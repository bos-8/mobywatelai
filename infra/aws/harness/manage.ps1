[CmdletBinding()]
param(
    [Parameter(Position = 0)]
    [ValidateSet('plan', 'deploy', 'update', 'destroy', 'status')]
    [string]$Action = 'plan',
    [string]$Profile = $(if ($env:AWS_PROFILE) { $env:AWS_PROFILE } elseif ($env:AWS_DEFAULT_PROFILE) { $env:AWS_DEFAULT_PROFILE } else { 'default' })
)

$ErrorActionPreference = 'Stop'
$terraformRoot = [IO.Path]::GetFullPath($PSScriptRoot)
$statePath = Join-Path $terraformRoot 'terraform.tfstate'
$configPath = Join-Path $terraformRoot 'terraform.tfvars'

foreach ($command in @('terraform', 'aws')) {
    if (-not (Get-Command $command -ErrorAction SilentlyContinue)) { throw "$command is required. See docs/0211-agent-terraform.pl.md." }
}
if ([string]::IsNullOrWhiteSpace($Profile) -or $Profile -match '[\r\n\x00]') { throw 'Provide a valid AWS profile name.' }
if ($env:AWS_ACCESS_KEY_ID -or $env:AWS_SECRET_ACCESS_KEY -or $env:AWS_SESSION_TOKEN) {
    throw 'Static/session credential environment variables are set. Remove them from this terminal before using the SSO profile; the script does not change your credentials.'
}
if (($env:TF_WORKSPACE -and $env:TF_WORKSPACE -ne 'default') -or
    ((Test-Path -LiteralPath (Join-Path $terraformRoot '.terraform/environment')) -and
    (Get-Content -LiteralPath (Join-Path $terraformRoot '.terraform/environment') -Raw).Trim() -ne 'default')) {
    throw 'This shared agent uses only the default workspace and its own local state.'
}
if ($Action -in @('update', 'destroy', 'status') -and -not (Test-Path -LiteralPath $statePath)) {
    throw 'No local Terraform state. Use deploy for the first creation, or restore the correct state before update/destroy/status.'
}

# Explicitly use the SAME profile for the CLI preflight and Terraform provider.
# Never print cached credentials or trigger an interactive login from a deploy.
$PSNativeCommandUseErrorActionPreference = $false
$identityResponse = & aws sts get-caller-identity --profile $Profile --region eu-central-1 --output json --no-cli-pager --cli-connect-timeout 10 --cli-read-timeout 20 2>&1
if ($LASTEXITCODE -ne 0) {
    $quotedProfile = "'" + $Profile.Replace("'", "''") + "'"
    throw "AWS session unavailable for profile $quotedProfile. Run: aws sso login --profile $quotedProfile. Then repeat this command."
}
try { $accountId = (($identityResponse -join "`n") | ConvertFrom-Json).Account } catch { throw 'AWS returned an invalid identity response.' }
if ($accountId -notmatch '^[0-9]{12}$') { throw 'AWS did not return a valid account ID.' }

if (Test-Path -LiteralPath $statePath) {
    $state = Get-Content -LiteralPath $statePath -Raw | ConvertFrom-Json
    $stateAccounts = @(@($state.outputs.agent.value.account_id) + @(
        $state.resources | Where-Object type -eq 'aws_caller_identity' | ForEach-Object { $_.instances.attributes.account_id }
    ) | Where-Object { $_ } | Select-Object -Unique)
    if ($stateAccounts.Count -gt 0 -and ($stateAccounts.Count -ne 1 -or $stateAccounts[0] -ne $accountId)) {
        throw 'The signed-in AWS account differs from the Terraform state. Nothing was applied or deleted.'
    }
    if ($state.resources.Count -gt 0 -and $stateAccounts.Count -eq 0) { throw 'Cannot verify the account of the existing state. Restore its account metadata before deployment.' }
}

# Pin the first authenticated account locally, once. Never rewrite user inputs.
if ($Action -ne 'status' -and -not (Test-Path -LiteralPath $configPath) -and
    -not (Test-Path -LiteralPath (Join-Path $terraformRoot 'terraform.tfvars.json')) -and -not $env:TF_VAR_aws_account_id) {
    $configStream = [IO.File]::Open($configPath, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write, [IO.FileShare]::None)
    $configWriter = [IO.StreamWriter]::new($configStream, [Text.UTF8Encoding]::new($false))
    try { $configWriter.Write("# Account pinned from the first authenticated AWS session. No credentials.`naws_account_id = `"$accountId`"`n") } finally { $configWriter.Dispose() }
    Write-Host 'Created ignored terraform.tfvars with the authenticated account ID.'
}
Write-Host "AWS profile: $Profile | account: $accountId | region: eu-central-1"

function Invoke-AgentTerraform {
    param([string[]]$TerraformArguments)
    & terraform "-chdir=$terraformRoot" @TerraformArguments
    if ($LASTEXITCODE -ne 0) { throw "Terraform failed with exit code $LASTEXITCODE." }
}

# Initialization installs the locked provider and opens this root's own state.
# It never creates AWS resources and never auto-migrates another backend.
Invoke-AgentTerraform -TerraformArguments @('init', '-input=false', '-lockfile=readonly')

switch ($Action) {
    'plan'    { Invoke-AgentTerraform -TerraformArguments @('plan', '-input=false', '-lock-timeout=60s', "-var=aws_profile=$Profile") }
    'deploy'  { Invoke-AgentTerraform -TerraformArguments @('apply', '-lock-timeout=60s', "-var=aws_profile=$Profile") }
    'update'  { Invoke-AgentTerraform -TerraformArguments @('apply', '-lock-timeout=60s', "-var=aws_profile=$Profile") }
    'destroy' { Invoke-AgentTerraform -TerraformArguments @('destroy', '-lock-timeout=60s', "-var=aws_profile=$Profile") }
    'status' { Invoke-AgentTerraform -TerraformArguments @('output', 'agent') }
}
if ($Action -in @('deploy', 'update')) {
    & (Join-Path $PSScriptRoot 'export-env.ps1') -Environment all
}
