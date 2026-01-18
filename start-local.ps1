# =======================================
# Fast Food Ordering System - Local Startup
# =======================================

Write-Host "`n╔════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║  Fast Food Ordering System - LOCAL    ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════╝`n" -ForegroundColor Cyan

# Function to check if port is in use
function Test-Port {
    param($Port)
    $connection = Test-NetConnection -ComputerName localhost -Port $Port -WarningAction SilentlyContinue -InformationLevel Quiet
    return $connection
}

# Function to kill process on port
function Stop-ProcessOnPort {
    param($Port)
    $process = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique
    if ($process) {
        Stop-Process -Id $process -Force -ErrorAction SilentlyContinue
        Write-Host "✓ Stopped process on port $Port" -ForegroundColor Yellow
        Start-Sleep -Seconds 2
    }
}

Write-Host "📋 Pre-flight checks..." -ForegroundColor Yellow

# Check Node.js
Write-Host "  Checking Node.js... " -NoNewline
try {
    $nodeVersion = node --version
    Write-Host "✓ $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js not found!" -ForegroundColor Red
    Write-Host "  Please install Node.js from https://nodejs.org" -ForegroundColor Red
    exit 1
}

# Check if ports are available
Write-Host "  Checking ports... " -NoNewline
if (Test-Port 5000) {
    Write-Host "Port 5000 in use" -ForegroundColor Yellow
    Stop-ProcessOnPort 5000
}
if (Test-Port 5173) {
    Write-Host "Port 5173 in use" -ForegroundColor Yellow
    Stop-ProcessOnPort 5173
}
Write-Host "✓ Ports available" -ForegroundColor Green

Write-Host "`n🔧 Starting services...`n" -ForegroundColor Cyan

# Start Backend
Write-Host "1️⃣  Starting Backend (Port 5000)..." -ForegroundColor Yellow
Set-Location "E:\Fast Food Ordering System\fast-food-website\backend"

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "   Installing backend dependencies..." -ForegroundColor Yellow
    npm install | Out-Null
}

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'E:\Fast Food Ordering System\fast-food-website\backend'; Write-Host '🚀 BACKEND SERVER' -ForegroundColor Green; npm start" -WindowStyle Normal
Write-Host "   ✓ Backend starting..." -ForegroundColor Green
Start-Sleep -Seconds 5

# Start Frontend
Write-Host "`n2️⃣  Starting Frontend (Port 5173)..." -ForegroundColor Yellow
Set-Location "E:\Fast Food Ordering System\fast-food-website\frontend"

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "   Installing frontend dependencies..." -ForegroundColor Yellow
    npm install | Out-Null
}

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'E:\Fast Food Ordering System\fast-food-website\frontend'; Write-Host '🚀 FRONTEND SERVER' -ForegroundColor Green; npm run dev" -WindowStyle Normal
Write-Host "   ✓ Frontend starting..." -ForegroundColor Green
Start-Sleep -Seconds 5

# Verify servers
Write-Host "`n✅ Verifying servers...`n" -ForegroundColor Cyan

$backendOk = $false
$frontendOk = $false

# Check Backend
Write-Host "   Backend (http://localhost:5000)... " -NoNewline
try {
    $response = Invoke-WebRequest -Uri "http://localhost:5000/api/health" -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
    Write-Host "✓ RUNNING" -ForegroundColor Green
    $backendOk = $true
} catch {
    Write-Host "✗ NOT RESPONDING" -ForegroundColor Red
}

# Check Frontend
Write-Host "   Frontend (http://localhost:5173)... " -NoNewline
try {
    $response = Invoke-WebRequest -Uri "http://localhost:5173" -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
    Write-Host "✓ RUNNING" -ForegroundColor Green
    $frontendOk = $true
} catch {
    Write-Host "✗ NOT RESPONDING" -ForegroundColor Red
}

# Final status
Write-Host "`n╔════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║         🎉 SERVERS STARTED!           ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════╝`n" -ForegroundColor Green

Write-Host "📍 Access your application:" -ForegroundColor Cyan
Write-Host "   Frontend:  http://localhost:5173" -ForegroundColor White
Write-Host "   Backend:   http://localhost:5000" -ForegroundColor White
Write-Host "   Database:  MongoDB Atlas (Cloud)" -ForegroundColor White

Write-Host "`n🌐 Production URLs:" -ForegroundColor Cyan
Write-Host "   Frontend:  https://quickbites-ymjz.onrender.com" -ForegroundColor White
Write-Host "   Backend:   https://fast-food-ordering-system-1.onrender.com" -ForegroundColor White

Write-Host "`n💡 Tips:" -ForegroundColor Yellow
Write-Host "   • Changes on localhost sync to production automatically" -ForegroundColor Gray
Write-Host "   • Both environments use the same MongoDB Atlas database" -ForegroundColor Gray
Write-Host "   • Press Ctrl+C in server windows to stop" -ForegroundColor Gray

Write-Host "`n✨ Happy coding!`n" -ForegroundColor Green

# Keep this window open
Write-Host "Press any key to close this window..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
