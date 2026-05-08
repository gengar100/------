$ErrorActionPreference = 'Stop'

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Resolve-Path (Join-Path $scriptDir '..')
$sourceDir = Join-Path $projectRoot 'cloudfunctions'
$targetDir = Join-Path $projectRoot 'unpackage\dist\dev\mp-weixin\cloudfunctions'

if (-not (Test-Path -LiteralPath $sourceDir)) {
  Write-Error "Source directory not found: $sourceDir. Please make sure cloudfunctions exists in the project root."
  exit 1
}

New-Item -ItemType Directory -Force -Path $targetDir | Out-Null

$resolvedProjectRoot = [System.IO.Path]::GetFullPath($projectRoot)
$resolvedTargetDir = [System.IO.Path]::GetFullPath($targetDir)

if (-not $resolvedTargetDir.StartsWith($resolvedProjectRoot, [System.StringComparison]::OrdinalIgnoreCase)) {
  Write-Error "Target directory is outside the project root. Sync stopped: $resolvedTargetDir"
  exit 1
}

Get-ChildItem -LiteralPath $targetDir -Force | Remove-Item -Recurse -Force
Copy-Item -Path (Join-Path $sourceDir '*') -Destination $targetDir -Recurse -Force

Write-Host "Cloud functions synced successfully."
Write-Host "Source: $sourceDir"
Write-Host "Target: $targetDir"
Write-Host "Next: open unpackage/dist/dev/mp-weixin in WeChat DevTools, then right-click each cloud function and upload/deploy it."
