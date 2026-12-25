<#
.SYNOPSIS
    Starts KnowSphere backend (Django) and frontend (Vite) and opens the app in your browser.
#>
$ErrorActionPreference = "Stop"

$RootDir = Split-Path -Parent $PSScriptRoot
$BackendDir = Join-Path $RootDir "backend"
$FrontendDir = Join-Path $RootDir "frontend"
$PythonExe = Join-Path $BackendDir ".venv\Scripts\python.exe"

if (-not (Test-Path $PythonExe)) {
    Write-Error "Backend virtual environment not found at $PythonExe. See README.md for setup."
}

$EnvFile = Join-Path $BackendDir ".env"
$BackendCmd = if (Test-Path $EnvFile) {
    "Set-Location '$BackendDir'; & '$PythonExe' manage.py runserver 127.0.0.1:8000"
} else {
    "Set-Location '$BackendDir'; `$env:USE_SQLITE_FOR_LOCAL_SETUP='True'; & '$PythonExe' manage.py runserver 127.0.0.1:8000"
}

$FrontendCmd = "Set-Location '$FrontendDir'; npm run dev -- --host 127.0.0.1 --port 5173"

Write-Host "Starting KnowSphere backend on http://127.0.0.1:8000 ..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", $BackendCmd

Write-Host "Starting KnowSphere frontend on http://127.0.0.1:5173 ..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", $FrontendCmd

Write-Host "Waiting for servers to become ready..." -ForegroundColor Yellow
$Ready = $false
for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Milliseconds 500
    try {
        $null = Invoke-WebRequest -Uri "http://127.0.0.1:8000/api/v1/health/" -UseBasicParsing -TimeoutSec 2
        $null = Invoke-WebRequest -Uri "http://127.0.0.1:5173/" -UseBasicParsing -TimeoutSec 2
        $Ready = $true
        break
    } catch {
        # Keep polling until both servers respond
    }
}

if ($Ready) {
    Write-Host "KnowSphere is live! Opening http://127.0.0.1:5173/ ..." -ForegroundColor Green
} else {
    Write-Warning "Servers are still starting; opening http://127.0.0.1:5173/ anyway."
}

Start-Process "http://127.0.0.1:5173/"
