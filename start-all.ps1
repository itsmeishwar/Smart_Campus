# Smart Campus - start BOTH the backend API and the web frontend.
#
# Why this exists: the web app runs against the real API
# (web/.env.local sets VITE_USE_MOCK=false), so logging in fails if only
# the frontend is started. This script starts whichever service is not
# already listening, each in its own PowerShell window:
#   backend  -> http://localhost:8000  (API docs at /docs)
#   frontend -> http://localhost:5173
#
# Run from the project root:
#   .\start-all.ps1
# If PowerShell blocks scripts, run instead:
#   powershell -ExecutionPolicy Bypass -File .\start-all.ps1
#
# Stop a service with Ctrl+C in its window.

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$backendDir = Join-Path $root 'backend'
$webDir = Join-Path $root 'web'

function Test-PortListening([int]$Port) {
    return [bool](Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue)
}

function Start-ServiceWindow([string]$Title, [string]$WorkDir, [string]$Command) {
    $cmd = "Set-Location -LiteralPath '$WorkDir'; $Command"
    Start-Process powershell -ArgumentList '-NoExit', '-Command', $cmd
    Write-Host "Started $Title in a new window."
}

# --- Backend (port 8000) ---------------------------------------------------
if (Test-PortListening 8000) {
    Write-Host 'Backend already running on port 8000 - leaving it as is.'
} else {
    $venvPython = Join-Path $backendDir '.venv\Scripts\python.exe'
    $python = if (Test-Path $venvPython) { $venvPython } else { 'python' }
    Write-Host 'Backend not running - starting it (MySQL/XAMPP must be running)...'
    Start-ServiceWindow 'backend' $backendDir "& '$python' -m uvicorn app.main:app --port 8000 --host 127.0.0.1"
}

# --- Frontend (port 5173) --------------------------------------------------
if (Test-PortListening 5173) {
    Write-Host 'Frontend already running on port 5173 - leaving it as is.'
} else {
    Write-Host 'Frontend not running - starting it...'
    Start-ServiceWindow 'frontend' $webDir 'npm run dev'
}

Write-Host ''
Write-Host 'Done. Open http://localhost:5173 and sign in with:'
Write-Host '  admin / admin123   |   teacher / teacher123   |   student / student123'
Write-Host 'Stop a service with Ctrl+C in its window.'
