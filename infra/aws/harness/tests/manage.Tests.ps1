# Standalone regression checks; mocked CLI commands never contact AWS or apply Terraform.
$ErrorActionPreference = 'Stop'
$testParent = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../.terraform'))
$testRoot = Join-Path $testParent ('manage-test-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $testRoot -Force | Out-Null
Copy-Item -LiteralPath (Join-Path $PSScriptRoot '../manage.ps1') -Destination (Join-Path $testRoot 'manage.ps1')
$testScript = Join-Path $testRoot 'manage.ps1'
[IO.File]::WriteAllText((Join-Path $testRoot 'export-env.ps1'), '$global:AgentTestExportCount++')
$global:AgentTestExportCount = 0
$statePath = Join-Path $testRoot 'terraform.tfstate'
$configPath = Join-Path $testRoot 'terraform.tfvars'
$environmentSnapshot = @{}
foreach ($name in @('AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY', 'AWS_SESSION_TOKEN', 'TF_WORKSPACE', 'TF_VAR_aws_account_id')) {
    $environmentSnapshot[$name] = [Environment]::GetEnvironmentVariable($name, 'Process')
    [Environment]::SetEnvironmentVariable($name, $null, 'Process')
}
$global:AgentTestCalls = [Collections.Generic.List[object]]::new()
$global:AgentTestAwsCalls = [Collections.Generic.List[object]]::new()
$global:AgentTestExitCode = 0
$global:AgentTestAwsExitCode = 0
$global:AgentTestAccount = '123456789012'

function global:terraform {
    $global:AgentTestCalls.Add(@($args))
    $global:LASTEXITCODE = $global:AgentTestExitCode
}
function global:aws {
    $global:AgentTestAwsCalls.Add(@($args))
    $global:LASTEXITCODE = $global:AgentTestAwsExitCode
    @{ Account = $global:AgentTestAccount } | ConvertTo-Json -Compress
}
function Write-TestState {
    @{ version = 4; outputs = @{ agent = @{ value = @{ account_id = '123456789012' } } }; resources = @() } |
        ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $statePath
}
function Assert-Blocked {
    param([string]$Action, [string]$MessagePattern)
    $global:AgentTestCalls.Clear()
    $blocked = $false
    try { & $testScript $Action -Profile 'sso test' } catch { $blocked = $_.Exception.Message -like $MessagePattern }
    if (-not $blocked -or $global:AgentTestCalls.Count -ne 0) { throw "Expected $Action to stop before Terraform: $MessagePattern" }
}

try {
    foreach ($action in @('plan', 'deploy', 'update', 'status', 'destroy')) {
        $global:AgentTestExportCount = 0
        $global:AgentTestCalls.Clear()
        $global:AgentTestAwsCalls.Clear()
        if ($action -in @('update', 'status', 'destroy')) { Write-TestState }
        & $testScript $action -Profile 'sso test'
        $expectedExports = if ($action -in @('deploy','update')) { 1 } else { 0 }
        if ($global:AgentTestExportCount -ne $expectedExports) { throw "Wrong env export count for $action" }
        $expected = switch ($action) { 'deploy' { 'apply' }; 'update' { 'apply' }; 'status' { 'output' }; default { $action } }
        if ($global:AgentTestCalls.Count -ne 2 -or $global:AgentTestCalls[0][1] -ne 'init' -or $global:AgentTestCalls[1][1] -ne $expected) {
            throw "Wrong command sequence for $action"
        }
        if ($global:AgentTestAwsCalls.Count -ne 1) { throw 'Expected one identity preflight.' }
        $awsCall = $global:AgentTestAwsCalls[0]
        $profileIndex = [Array]::IndexOf($awsCall, '--profile')
        if ($profileIndex -lt 0 -or $awsCall[$profileIndex + 1] -ne 'sso test') { throw 'CLI profile was lost or split.' }
        if ($action -ne 'status' -and '-var=aws_profile=sso test' -notin $global:AgentTestCalls[1]) { throw 'Terraform must use the same profile as STS.' }
        foreach ($call in $global:AgentTestCalls) {
            if ($call[0] -ne "-chdir=$testRoot" -or '-auto-approve' -in $call) { throw 'Unsafe invocation arguments.' }
        }
        Write-Output "PASS: $action uses the same SSO profile and isolated Terraform root."
    }

    $initialConfig = Get-Content -LiteralPath $configPath -Raw
    if ($initialConfig -notmatch 'aws_account_id = "123456789012"' -or $initialConfig -match 'access_key|secret_key|session_token') { throw 'Invalid account bootstrap.' }
    Write-Output 'PASS: first authenticated account is pinned without credentials.'
    Add-Content -LiteralPath $configPath -Value '# User configuration must survive.'
    $existingConfig = Get-Content -LiteralPath $configPath -Raw
    & $testScript plan -Profile 'sso test'
    if ((Get-Content -LiteralPath $configPath -Raw) -cne $existingConfig) { throw 'User configuration was overwritten.' }
    Write-Output 'PASS: existing configuration is preserved.'

    $global:AgentTestAccount = '999999999999'
    Assert-Blocked destroy '*differs from the Terraform state*'
    $global:AgentTestAccount = '123456789012'
    Write-Output 'PASS: a different account cannot modify existing infrastructure.'

    Remove-Item -LiteralPath $statePath
    foreach ($action in @('update', 'destroy', 'status')) { Assert-Blocked $action '*No local Terraform state*' }
    Write-Output 'PASS: update/destroy/status refuse missing state.'

    $global:AgentTestAwsExitCode = 255
    Assert-Blocked deploy '*aws sso login*'
    $global:AgentTestAwsExitCode = 0
    Write-Output 'PASS: expired SSO stops before initialization and gives login guidance.'

    $global:AgentTestAccount = 'invalid'
    Assert-Blocked deploy '*valid account ID*'
    $global:AgentTestAccount = '123456789012'
    Write-Output 'PASS: malformed identity is rejected.'

    $env:AWS_ACCESS_KEY_ID = 'test-placeholder'
    Assert-Blocked deploy '*credential environment variables*'
    Remove-Item Env:/AWS_ACCESS_KEY_ID
    Write-Output 'PASS: credential environment conflicts are rejected.'

    $env:TF_WORKSPACE = 'other'
    Assert-Blocked deploy '*only the default workspace*'
    Remove-Item Env:/TF_WORKSPACE
    Write-Output 'PASS: a different workspace cannot bypass state checks.'

    $global:AgentTestExitCode = 7
    $global:AgentTestCalls.Clear()
    $blocked = $false
    try { & $testScript deploy -Profile 'sso test' } catch { $blocked = $_.Exception.Message -like '*exit code 7*' }
    if (-not $blocked -or $global:AgentTestCalls.Count -ne 1) { throw 'Failed initialization must stop deployment.' }
    Write-Output 'PASS: failed initialization never continues to apply.'
} finally {
    Remove-Item Function:/terraform, Function:/aws
    Remove-Variable AgentTestCalls, AgentTestAwsCalls, AgentTestExitCode, AgentTestAwsExitCode, AgentTestAccount -Scope Global
    foreach ($name in $environmentSnapshot.Keys) { [Environment]::SetEnvironmentVariable($name, $environmentSnapshot[$name], 'Process') }
    $resolvedTestRoot = [IO.Path]::GetFullPath($testRoot)
    if ([IO.Path]::GetDirectoryName($resolvedTestRoot) -ne $testParent -or [IO.Path]::GetFileName($resolvedTestRoot) -notlike 'manage-test-*') {
        throw 'Unsafe temporary test directory.'
    }
    Remove-Item -LiteralPath $resolvedTestRoot -Recurse -Force
}
