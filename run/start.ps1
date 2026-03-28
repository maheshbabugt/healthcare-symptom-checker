$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $projectRoot

if (-not (Test-Path -LiteralPath ".\\node_modules")) {
  Write-Host "Installing dependencies..."
  npm install
}

Write-Host "Starting Healthcare Symptom Checker..."
npm start
