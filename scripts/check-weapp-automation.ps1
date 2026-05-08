. (Join-Path $PSScriptRoot 'weapp-automation.config.ps1')

$config = Get-WeappAutomationConfig
$wsEndpoint = $config.WsEndpoint
$checkerPath = Join-Path $PSScriptRoot 'check-weapp-automation.mjs'

if (-not (Test-Path -LiteralPath $checkerPath)) {
    throw "Automation smoke-check script not found: $checkerPath"
}

$tcpCheck = Test-NetConnection -ComputerName 127.0.0.1 -Port $config.AutoPort -WarningAction SilentlyContinue
if (-not $tcpCheck.TcpTestSucceeded) {
    throw "Port $($config.AutoPort) is not listening. Run start-weapp-automation.ps1 first."
}

$env:WEAPP_WS_ENDPOINT = $wsEndpoint

Write-Host "Running automation smoke check..." -ForegroundColor Cyan
Write-Host "wsEndpoint: $wsEndpoint"
Write-Host "Check target: connect + currentPage"

node $checkerPath

if ($LASTEXITCODE -ne 0) {
    throw "Automation smoke check failed. Exit code: $LASTEXITCODE"
}
