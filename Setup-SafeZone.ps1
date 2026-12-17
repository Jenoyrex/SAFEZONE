# Run from the SafeZone folder: .\Setup-SafeZone.ps1
$ErrorActionPreference = 'Stop'
if (-not (Get-Command node -ErrorAction SilentlyContinue) -or -not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
  Write-Host "Node.js LTS + npm are required. Install from https://nodejs.org then re-run." -ForegroundColor Red
  exit 1
}
Write-Host "Node $(node -v), npm $(npm.cmd -v)"
if (Test-Path -LiteralPath 'package-lock.json') { npm.cmd ci } else { npm.cmd install }
if ($LASTEXITCODE -ne 0) { Write-Host "Dependency installation failed - see errors above." -ForegroundColor Red; exit 1 }
Write-Host "Setup complete. Start the app with: npm run dev" -ForegroundColor Green
Write-Host "Then open http://localhost:3000. For production, run npm run build followed by npm run start."
