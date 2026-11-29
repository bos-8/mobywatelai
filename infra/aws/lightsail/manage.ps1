[CmdletBinding()]
param(
    [Parameter(Position=0)][ValidateSet('plan','deploy','update','destroy','status')][string]$Action = 'plan',
    [string]$Profile = $(if ($env:AWS_PROFILE) { $env:AWS_PROFILE } else { 'bosit' }),
    [switch]$AutoApprove
)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
$root = [IO.Path]::GetFullPath($PSScriptRoot)
. (Join-Path $root 'plan-guard.ps1')
$repositoryRoot = [IO.Path]::GetFullPath((Join-Path $root '../../..'))
foreach ($command in @('aws','terraform')) {
    if (-not (Get-Command $command -ErrorAction SilentlyContinue)) { throw "$command is required." }
}
if ($env:AWS_ACCESS_KEY_ID -or $env:AWS_SECRET_ACCESS_KEY -or $env:AWS_SESSION_TOKEN) { throw 'Remove conflicting AWS credential environment variables; use an SSO profile.' }
if ($env:TF_WORKSPACE -and $env:TF_WORKSPACE -ne 'default') { throw 'Use the default Terraform workspace for this shared service.' }
if ($Action -in @('update','destroy','status') -and -not (Test-Path -LiteralPath (Join-Path $root 'terraform.tfstate'))) { throw 'No hosting state. Deploy first, or restore the correct state.' }
$identity = & aws sts get-caller-identity --profile $Profile --region eu-central-1 --output json --no-cli-pager --cli-connect-timeout 10 --cli-read-timeout 15 2>&1
if ($LASTEXITCODE -ne 0) { throw "AWS session unavailable. Run: aws sso login --profile $Profile" }
$account = (($identity -join "`n") | ConvertFrom-Json).Account
$agent = & terraform "-chdir=$(Join-Path $root '../harness')" output -json agent
if ($LASTEXITCODE -ne 0 -or (($agent -join "`n") | ConvertFrom-Json).account_id -ne $account) { throw 'The agent state and signed-in account must match.' }
$workspaceMarker = Join-Path $root '.terraform/environment'
if ((Test-Path -LiteralPath $workspaceMarker) -and (Get-Content -LiteralPath $workspaceMarker -Raw).Trim() -ne 'default') { throw 'Use the default workspace.' }
$statePath = Join-Path $root 'terraform.tfstate'
if (Test-Path -LiteralPath $statePath) {
    $saved = (Get-Content -LiteralPath $statePath -Raw | ConvertFrom-Json).outputs.hosting.value
    if (-not $saved.account_id -or $saved.account_id -ne $account) { throw 'Hosting state belongs to a different or unknown account.' }
}
function Invoke-WebTerraform([string[]]$Arguments) {
    & terraform "-chdir=$root" @Arguments
    if ($LASTEXITCODE -ne 0) { throw "Terraform failed ($LASTEXITCODE)." }
}
Invoke-WebTerraform @('init','-input=false','-lockfile=readonly')
$variables = @("-var=aws_profile=$Profile", "-var=aws_account_id=$account")
function Apply-WebPlan {
    Invoke-WebTerraform (@('plan','-input=false','-lock-timeout=60s','-out=web.tfplan') + $variables)
    $json = & terraform "-chdir=$root" show -json web.tfplan
    if ($LASTEXITCODE -ne 0) { throw 'Cannot review saved hosting plan.' }
    $plan = ($json -join "`n") | ConvertFrom-Json -Depth 100
    Assert-WebDeploymentPlan -Changes $plan.resource_changes
    $arguments = @('apply','-input=false','web.tfplan')
    if (-not $AutoApprove) {
        if ((Read-Host 'Apply the hosting plan above? Type yes') -cne 'yes') { throw 'Hosting apply cancelled.' }
    }
    Invoke-WebTerraform $arguments
}
if ($Action -eq 'plan') { Invoke-WebTerraform (@('plan','-input=false') + $variables); return }
if ($Action -eq 'status') { Invoke-WebTerraform @('output','hosting'); return }
if ($Action -eq 'destroy') {
    $arguments = @('destroy','-lock-timeout=60s') + $variables
    if ($AutoApprove) { $arguments += '-auto-approve' }
    Invoke-WebTerraform $arguments
    if (Test-Path -LiteralPath (Join-Path $root 'release.auto.tfvars.json')) { Remove-Item -LiteralPath (Join-Path $root 'release.auto.tfvars.json') }
    return
}
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) { throw 'Docker with a Linux engine is required for deploy/update.' }
$engine = & docker info --format '{{.OSType}}'
if ($LASTEXITCODE -ne 0 -or $engine -ne 'linux') { throw 'Start the Docker Linux engine.' }
$previousUrl = if (Test-Path -LiteralPath $statePath) { ((Get-Content -LiteralPath $statePath -Raw | ConvertFrom-Json).outputs.hosting.value.url) } else { $null }
Apply-WebPlan
$hosting = ((& terraform "-chdir=$root" output -json hosting) -join "`n") | ConvertFrom-Json
$tag = 'release-' + [DateTime]::UtcNow.ToString('yyyyMMddHHmmss') + '-' + [guid]::NewGuid().ToString('N').Substring(0,8)
$image = "$($hosting.repository):$tag"
& docker build --platform linux/amd64 --file (Join-Path $repositoryRoot 'infra/docker/Dockerfile') --tag $image $repositoryRoot
if ($LASTEXITCODE -ne 0) { throw 'Docker build failed; the active deployment was kept.' }
$configRoot = Join-Path $root ('.terraform/docker-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $configRoot -Force | Out-Null
$oldDockerConfig = $env:DOCKER_CONFIG
$oldDockerHost = $env:DOCKER_HOST
$oldDockerContext = $env:DOCKER_CONTEXT
$daemonHost = if ($oldDockerHost -and -not $oldDockerContext) { $oldDockerHost } else { & docker context inspect --format '{{.Endpoints.docker.Host}}' }
if (-not $daemonHost -or $LASTEXITCODE -ne 0) { throw 'Cannot preserve the Docker daemon endpoint.' }
try {
    $env:DOCKER_CONFIG = $configRoot
    $env:DOCKER_CONTEXT = $null
    $env:DOCKER_HOST = $daemonHost
    $password = & aws ecr get-login-password --profile $Profile --region eu-central-1 --no-cli-pager
    if ($LASTEXITCODE -ne 0) { throw 'Cannot get ECR login token.' }
    # A nonempty auths map prevents Docker from auto-selecting a Windows
    # credential helper. Use only this ephemeral config, never the global store.
    $registryAuth = @{}
    $registryAuth[$hosting.repository.Split('/')[0]] = @{ auth = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("AWS:$password")) }
    [IO.File]::WriteAllText((Join-Path $configRoot 'config.json'), (@{auths=$registryAuth} | ConvertTo-Json -Depth 5), [Text.UTF8Encoding]::new($false))
    & docker push $image
    if ($LASTEXITCODE -ne 0) { throw 'Image upload failed; the active deployment was kept.' }
} finally {
    $password = $null
    $registryAuth = $null
    $env:DOCKER_CONFIG = $oldDockerConfig
    $env:DOCKER_HOST = $oldDockerHost
    $env:DOCKER_CONTEXT = $oldDockerContext
    $resolvedConfig = [IO.Path]::GetFullPath($configRoot)
    $safeParent = [IO.Path]::GetFullPath((Join-Path $root '.terraform')) + [IO.Path]::DirectorySeparatorChar
    if (-not $resolvedConfig.StartsWith($safeParent, [StringComparison]::OrdinalIgnoreCase)) { throw 'Unsafe Docker credential cleanup path.' }
    Remove-Item -LiteralPath $resolvedConfig -Recurse -Force
}
$digest = & aws ecr describe-images --repository-name mobywatelai-web --image-ids "imageTag=$tag" --query 'imageDetails[0].imageDigest' --output text --profile $Profile --region eu-central-1 --no-cli-pager
if ($LASTEXITCODE -ne 0 -or $digest -notmatch '^sha256:[a-f0-9]{64}$') { throw 'ECR did not return a valid image digest.' }
$releasePath = Join-Path $root 'release.auto.tfvars.json'
$oldRelease = if (Test-Path -LiteralPath $releasePath) { [IO.File]::ReadAllText($releasePath) } else { $null }
try {
    [IO.File]::WriteAllText($releasePath, (@{image_digest=$digest;image_tag=$tag} | ConvertTo-Json), [Text.UTF8Encoding]::new($false))
    Apply-WebPlan
} catch {
    if ($null -ne $oldRelease) { [IO.File]::WriteAllText($releasePath, $oldRelease) } else { Remove-Item -LiteralPath $releasePath -ErrorAction SilentlyContinue }
    throw
}
$hosting = ((& terraform "-chdir=$root" output -json hosting) -join "`n") | ConvertFrom-Json
if ($previousUrl -and $previousUrl -ne $hosting.url) { throw 'Unexpected URL change after update.' }
$healthy = $false
for ($attempt=0; $attempt -lt 12; $attempt++) {
    try { $health = Invoke-RestMethod -Uri ($hosting.url.TrimEnd('/') + '/api/health') -TimeoutSec 10; if ($health.status -eq 'ok') { $healthy=$true; break } } catch {}
    Start-Sleep -Seconds 5
}
if (-not $healthy) { throw 'Deployment completed but the public health check did not pass. Inspect Lightsail deployment status.' }
Write-Host "Application URL: $($hosting.url)"
