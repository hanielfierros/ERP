# ERP V34 — arranque en PowerShell
# En PowerShell NO uses "npm start" (bloquea npm.ps1). Usa una de estas:
#   .\start.ps1
#   npm.cmd start
#   node server.js
Set-Location -LiteralPath $PSScriptRoot
Write-Host "Iniciando ERP Eben Ezer Aviation V34..." -ForegroundColor Cyan
node server.js