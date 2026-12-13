# SPDX-License-Identifier: AGPL-3.0-or-later
# SelfStream Hub installer for Windows (PowerShell).
#
# Usage:
#   & ([scriptblock]::Create((irm https://selfsuite.diegobarreto.dev/install.ps1))) lobby
param(
  [Parameter(Position = 0)]
  [string]$App = ""
)

$ErrorActionPreference = "Stop"
$Apps = @("lobby","revela-photos","matine","vitrola","lume-books","dita","bau-drive","nota-bene","folio","almanaque","engine-room","enxame","sarau","muro","esteira")

if (-not $App) {
  Write-Host "SelfStream Hub Installer — https://selfsuite.diegobarreto.dev"
  Write-Host ""
  Write-Host "Usage:"
  Write-Host "  & ([scriptblock]::Create((irm https://selfsuite.diegobarreto.dev/install.ps1))) <app>"
  Write-Host ""
  Write-Host ("Available apps: " + ($Apps -join ", "))
  exit 0
}

if ($Apps -notcontains $App) {
  throw "Unknown app '$App'. Available: $($Apps -join ', ')"
}

$Url = "https://github.com/BarretoDiego/$App/releases/latest/download/$App-windows-amd64.zip"
$InstallDir = Join-Path $env:LOCALAPPDATA "SelfStream\$App"
$TmpZip = Join-Path $env:TEMP "$App-windows-amd64.zip"

Write-Host "Downloading $App for Windows (x64)..."
Invoke-WebRequest -Uri $Url -OutFile $TmpZip -UseBasicParsing
New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
Expand-Archive -Path $TmpZip -DestinationPath $InstallDir -Force
Remove-Item $TmpZip -Force

$UserPath = [Environment]::GetEnvironmentVariable("Path", "User")
if ($UserPath -notlike "*$InstallDir*") {
  [Environment]::SetEnvironmentVariable("Path", "$UserPath;$InstallDir", "User")
  Write-Host "Added $InstallDir to your User PATH (reopen terminal to apply)."
}

Write-Host "Installed $App in $InstallDir."
Write-Host "Guide: https://selfsuite.diegobarreto.dev/apps/$App#rede"
