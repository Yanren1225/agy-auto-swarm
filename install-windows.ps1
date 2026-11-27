$ErrorActionPreference = 'Stop'

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$pluginName = 'auto-swarm'
$targetDir = Join-Path $env:USERPROFILE ".gemini\config\plugins\$pluginName"

Write-Host "[1/2] Installing Auto Swarm to $targetDir ..." -ForegroundColor Cyan
New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
Remove-Item -Path (Join-Path $targetDir 'assets'), (Join-Path $targetDir 'rules'), (Join-Path $targetDir 'skills') -Recurse -Force -ErrorAction SilentlyContinue

Copy-Item -Path (Join-Path $scriptDir 'plugin.json') -Destination $targetDir -Force
foreach ($doc in @('README.md', 'README.zh-CN.md', 'LICENSE')) {
  $src = Join-Path $scriptDir $doc
  if (Test-Path $src) {
    Copy-Item -Path $src -Destination $targetDir -Force
  }
}
Copy-Item -Path (Join-Path $scriptDir 'assets') -Destination $targetDir -Recurse -Force
Copy-Item -Path (Join-Path $scriptDir 'rules') -Destination $targetDir -Recurse -Force
Copy-Item -Path (Join-Path $scriptDir 'skills') -Destination $targetDir -Recurse -Force

Write-Host "[2/2] Verifying installed files ..." -ForegroundColor Cyan
foreach ($rel in @('plugin.json', 'assets\logo.svg', 'rules\AGENTS.md', 'skills\auto-swarm\SKILL.md')) {
  $full = Join-Path $targetDir $rel
  if (-not (Test-Path $full)) {
    throw "Missing expected file: $full"
  }
}

Write-Host ""
Write-Host "Auto Swarm installed!" -ForegroundColor Green
Write-Host "Antigravity discovers global plugins automatically (no restart needed)." -ForegroundColor Yellow
Write-Host "Manage or toggle it anytime under: Customizations -> Plugins -> Auto Swarm"
