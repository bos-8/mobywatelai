# Mock every native cloud/container command; these checks cannot deploy resources.
$ErrorActionPreference = 'Stop'
$parent = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../.terraform'))
$testRoot = Join-Path $parent ('guard-test-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $testRoot -Force | Out-Null
$script = Join-Path $testRoot 'manage.ps1'
Copy-Item -LiteralPath (Join-Path $PSScriptRoot '../manage.ps1') -Destination $script
Copy-Item -LiteralPath (Join-Path $PSScriptRoot '../plan-guard.ps1') -Destination (Join-Path $testRoot 'plan-guard.ps1')
$snapshot = @{}
foreach ($key in @('AWS_ACCESS_KEY_ID','AWS_SECRET_ACCESS_KEY','AWS_SESSION_TOKEN','TF_WORKSPACE')) {
    $snapshot[$key] = [Environment]::GetEnvironmentVariable($key)
    [Environment]::SetEnvironmentVariable($key, $null)
}
$global:WebTestActions = @('delete')
$global:WebTestCalls = [Collections.Generic.List[string]]::new()
$global:WebTestAccount = '123456789012'
function global:aws {
    $global:LASTEXITCODE = 0
    @{ Account = $global:WebTestAccount } | ConvertTo-Json -Compress
}
function global:terraform {
    $global:LASTEXITCODE = 0
    if ($args -contains 'agent') { @{ account_id = '123456789012' } | ConvertTo-Json -Compress; return }
    if ($args -contains 'show') {
        @{ resource_changes = @(@{ address='aws_lightsail_container_service.web'; change=@{actions=$global:WebTestActions} }) } | ConvertTo-Json -Depth 8 -Compress
        return
    }
    $global:WebTestCalls.Add(($args -join ' '))
}
function global:docker {
    $global:LASTEXITCODE = 0
    if ($args -contains 'info') { 'linux'; return }
    throw 'Unexpected Docker mutation in guard-only tests.'
}
function Assert-WebBlocked($Action, $Pattern) {
    $global:WebTestCalls.Clear()
    $blocked = $false
    try { & $script $Action -Profile 'test' -AutoApprove } catch { $blocked = $_.Exception.Message -like $Pattern }
    if (-not $blocked) { throw "Expected $Action to stop: $Pattern" }
    if (@($global:WebTestCalls | Where-Object { $_ -match '\s(apply|destroy)(\s|$)' }).Count) { throw 'A protected command reached apply/destroy.' }
}
try {
    Assert-WebBlocked 'update' '*No hosting state*'
    $global:WebTestAccount = '999999999999'
    Assert-WebBlocked 'deploy' '*agent state and signed-in account*'
    $global:WebTestAccount = '123456789012'
    Assert-WebBlocked 'deploy' '*refuses deletion or replacement*'
    $global:WebTestActions = @('create','delete')
    Assert-WebBlocked 'deploy' '*refuses deletion or replacement*'
    @{ outputs=@{hosting=@{value=@{account_id='999999999999'}}} } | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath (Join-Path $testRoot 'terraform.tfstate')
    Assert-WebBlocked 'deploy' '*different or unknown account*'
    . (Join-Path $testRoot 'plan-guard.ps1')
    $version = @{address='aws_lightsail_container_service_deployment_version.web[0]';change=@{actions=@('create','delete');before=@{service_name='mobywatelai-web'};after=@{service_name='mobywatelai-web'}}}
    Assert-WebDeploymentPlan -Changes @($version)
    $version.change.after.service_name = 'another-service'
    $rejected = $false
    try { Assert-WebDeploymentPlan -Changes @($version) } catch { $rejected = $true }
    if (-not $rejected) { throw 'A deployment must not switch the target service.' }
    Write-Host 'PASS: 7 hosting guards, including safe version replacement and service-name protection; no cloud/container mutations.'
} finally {
    foreach ($key in $snapshot.Keys) { [Environment]::SetEnvironmentVariable($key, $snapshot[$key]) }
    Remove-Item Function:/aws,Function:/terraform,Function:/docker -ErrorAction SilentlyContinue
    if ([IO.Path]::GetFullPath($testRoot).StartsWith($parent + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) {
        Remove-Item -LiteralPath $testRoot -Recurse -Force
    }
}
