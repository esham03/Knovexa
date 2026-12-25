<#
.SYNOPSIS
    Starts the KNOVEXA frontend (Vite) and opens the app in your default browser.
#>
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$frontendDir = Join-Path $root 'frontend'
$url = 'http://localhost:5173'

Write-Host 'Starting KNOVEXA (frontend-only edition) on http://localhost:5173 ...' -ForegroundColor Cyan
Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', "cd /d `"$frontendDir`" && npm run dev" -WindowStyle Minimized

for ($i = 0; $i -lt 30; $i++) {
    try {
        $resp = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 2
        if ($resp.StatusCode -ge 200 -and $resp.StatusCode -lt 500) {
            break
        }
    } catch {
        Start-Sleep -Milliseconds 700
    }
}

Write-Host "KNOVEXA is live! Opening $url ..." -ForegroundColor Green
Start-Process $url
