. (Join-Path $PSScriptRoot 'weapp-automation.config.ps1')

$config = Get-WeappAutomationConfig
$cliPath = $config.WeChatCliPath
$projectPath = [System.IO.Path]::GetFullPath($config.MiniProgramProjectPath)

if (-not (Test-Path -LiteralPath $cliPath)) {
    throw "WeChat DevTools CLI not found: $cliPath"
}

if (-not (Test-Path -LiteralPath $projectPath)) {
    throw "Mini Program output directory not found: $projectPath. Build mp-weixin output first."
}

Write-Host "Starting WeChat DevTools automation session..." -ForegroundColor Cyan
Write-Host "CLI: $cliPath"
Write-Host "Project: $projectPath"
Write-Host "auto-port: $($config.AutoPort)"
Write-Host "wsEndpoint: $($config.WsEndpoint)"

& $cliPath auto --project $projectPath --auto-port $config.AutoPort --trust-project --lang $config.Language

if ($LASTEXITCODE -ne 0) {
    throw "Failed to start WeChat DevTools automation session. Exit code: $LASTEXITCODE"
}

Write-Host ""
Write-Host "Automation session started." -ForegroundColor Green
Write-Host "Use this wsEndpoint for MCP: $($config.WsEndpoint)"
Write-Host "Next step: powershell -ExecutionPolicy Bypass -File `"$PSScriptRoot\check-weapp-automation.ps1`""
