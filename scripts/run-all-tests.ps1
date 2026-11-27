param(
    [switch]$SkipE2E
)

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $PSScriptRoot

Write-Host "=== [1/4] Backend Unit, Security, Academic & API Integration Tests (pytest + coverage) ===" -ForegroundColor Cyan
Push-Location (Join-Path $RootDir "backend")
python -m pytest --cov=app --cov-report=term-missing
if ($LASTEXITCODE -ne 0) { Pop-Location; exit $LASTEXITCODE }
Pop-Location

Write-Host "`n=== [2/4] Frontend Unit & Component Tests (Vitest + coverage) ===" -ForegroundColor Cyan
Push-Location (Join-Path $RootDir "frontend")
npm run test:coverage
if ($LASTEXITCODE -ne 0) { Pop-Location; exit $LASTEXITCODE }

Write-Host "`n=== [3/4] Frontend TypeScript & Production Bundle Build ===" -ForegroundColor Cyan
npm run build
if ($LASTEXITCODE -ne 0) { Pop-Location; exit $LASTEXITCODE }

npx tsc --noEmit -p tsconfig.test.json
if ($LASTEXITCODE -ne 0) { Pop-Location; exit $LASTEXITCODE }

if (-not $SkipE2E) {
    Write-Host "`n=== [4/4] End-to-End Real Browser Suite (Playwright + Live FastAPI/Vite) ===" -ForegroundColor Cyan
    npm run test:e2e
    if ($LASTEXITCODE -ne 0) { Pop-Location; exit $LASTEXITCODE }
}

Pop-Location
Write-Host "`nALL NEXORA TEST SUITES PASSED SUCCESSFULLY." -ForegroundColor Green
