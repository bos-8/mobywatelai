[CmdletBinding()]
param([ValidateSet('dev', 'qa', 'prod', 'all')][string]$Environment = 'all')

$ErrorActionPreference = 'Stop'
$repositoryRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../../..'))
$agentJson = & terraform "-chdir=$PSScriptRoot" output -json agent
if ($LASTEXITCODE -ne 0) { throw 'Deploy the agent before exporting configuration.' }
$oauthJson = & terraform "-chdir=$PSScriptRoot" output -json oauth
if ($LASTEXITCODE -ne 0) { throw 'Deploy OAuth before exporting configuration.' }
$agent = ($agentJson -join "`n") | ConvertFrom-Json
$oauth = ($oauthJson -join "`n") | ConvertFrom-Json
if ($agent.authentication -ne 'OAUTH_JWT' -or -not $oauth.client_secret) { throw 'OAuth output is missing or incomplete.' }

$settings = [ordered]@{
    AWS_PROFILE = ''
    AWS_REGION = $agent.region
    HARNESS_API_URL = $agent.invoke_url
    HARNESS_ARN = $agent.harness_arn
    HARNESS_ENDPOINT_NAME = 'DEFAULT'
    HARNESS_MODEL_ID = $agent.model_id
    HARNESS_TIMEOUT_SECONDS = '120'
    HARNESS_AUTH_MODE = 'oauth'
    HARNESS_OAUTH_TOKEN_URL = $oauth.token_url
    HARNESS_OAUTH_CLIENT_ID = $oauth.client_id
    HARNESS_OAUTH_CLIENT_SECRET = $oauth.client_secret
    HARNESS_OAUTH_SCOPE = $oauth.scope
}
$targets = @{
    dev = @('app/.env', 'app/.env.example')
    qa = @('infra/environments/qa/.env.qa', 'infra/environments/qa/.env.qa.example')
    prod = @('infra/environments/prod/.env.prod', 'infra/environments/prod/.env.prod.example')
}
foreach ($name in @('dev', 'qa', 'prod')) {
    if ($Environment -ne 'all' -and $Environment -ne $name) { continue }
    $relative = $targets[$name][0]
    & git -C $repositoryRoot check-ignore --quiet -- $relative
    if ($LASTEXITCODE -ne 0) { throw "Refusing to write credentials to a non-ignored file: $relative" }
    $destination = Join-Path $repositoryRoot $relative
    $source = if (Test-Path -LiteralPath $destination) { $destination } else { Join-Path $repositoryRoot $targets[$name][1] }
    $content = [IO.File]::ReadAllText($source)
    foreach ($entry in $settings.GetEnumerator()) {
        $value = [string]$entry.Value
        if ($value -match '[\r\n"#]') { throw 'Unsupported dotenv value; no credential was printed.' }
        $line = "$($entry.Key)=$value"
        $pattern = '(?m)^' + [regex]::Escape($entry.Key) + '=.*$'
        if ([regex]::IsMatch($content, $pattern)) {
            $content = [regex]::Replace($content, $pattern, [Text.RegularExpressions.MatchEvaluator]{ param($match) $line })
        } else { $content = $content.TrimEnd() + "`n$line`n" }
    }
    [IO.File]::WriteAllText($destination, $content, [Text.UTF8Encoding]::new($false))
    Write-Host "Updated $relative (server-only values; secrets hidden)."
}
