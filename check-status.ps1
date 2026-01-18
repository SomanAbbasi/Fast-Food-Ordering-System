# =======================================
# System Status Checker
# =======================================

Write-Host "`n╔════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║     SYSTEM STATUS CHECK                ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════╝`n" -ForegroundColor Cyan

# LOCAL SERVERS
Write-Host "🖥️  LOCAL SERVERS" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════`n" -ForegroundColor Gray

Write-Host "Backend (localhost:5000)... " -NoNewline
try {
    $backend = Invoke-WebRequest -Uri "http://localhost:5000/api/health" -UseBasicParsing -TimeoutSec 3 -ErrorAction Stop
    $data = $backend.Content | ConvertFrom-Json
    Write-Host "✅ RUNNING" -ForegroundColor Green
    Write-Host "   Status: $($data.status)" -ForegroundColor Gray
    Write-Host "   Database: $($data.database)" -ForegroundColor Gray
} catch {
    Write-Host "❌ OFFLINE" -ForegroundColor Red
    Write-Host "   Run: .\start-local.ps1" -ForegroundColor Yellow
}

Write-Host "`nFrontend (localhost:5173)... " -NoNewline
try {
    $frontend = Invoke-WebRequest -Uri "http://localhost:5173" -Method Head -UseBasicParsing -TimeoutSec 3 -ErrorAction Stop
    Write-Host "✅ RUNNING" -ForegroundColor Green
    Write-Host "   Open: http://localhost:5173" -ForegroundColor Gray
} catch {
    Write-Host "❌ OFFLINE" -ForegroundColor Red
    Write-Host "   Run: .\start-local.ps1" -ForegroundColor Yellow
}

# PRODUCTION SERVERS
Write-Host "`n`n🌐 PRODUCTION SERVERS" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════`n" -ForegroundColor Gray

Write-Host "Backend (Render.com)... " -NoNewline
try {
    $prodBackend = Invoke-WebRequest -Uri "https://fast-food-ordering-system-1.onrender.com/api/health" -UseBasicParsing -TimeoutSec 10 -ErrorAction Stop
    $data = $prodBackend.Content | ConvertFrom-Json
    Write-Host "✅ ONLINE" -ForegroundColor Green
    Write-Host "   Status: $($data.status)" -ForegroundColor Gray
    Write-Host "   Database: $($data.database)" -ForegroundColor Gray
    Write-Host "   URL: https://fast-food-ordering-system-1.onrender.com" -ForegroundColor Gray
} catch {
    Write-Host "❌ OFFLINE" -ForegroundColor Red
    Write-Host "   Check Render.com dashboard" -ForegroundColor Yellow
}

Write-Host "`nFrontend (Render.com)... " -NoNewline
try {
    $prodFrontend = Invoke-WebRequest -Uri "https://quickbites-ymjz.onrender.com" -Method Head -UseBasicParsing -TimeoutSec 10 -ErrorAction Stop
    Write-Host "✅ ONLINE" -ForegroundColor Green
    Write-Host "   URL: https://quickbites-ymjz.onrender.com" -ForegroundColor Gray
} catch {
    Write-Host "❌ OFFLINE" -ForegroundColor Red
    Write-Host "   Check Render.com dashboard" -ForegroundColor Yellow
}

# DATABASE
Write-Host "`n`n💾 DATABASE" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════`n" -ForegroundColor Gray

Write-Host "MongoDB Atlas... " -NoNewline
try {
    # Test through backend API
    $menu = Invoke-WebRequest -Uri "http://localhost:5000/api/menu/items?limit=1" -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
    $data = $menu.Content | ConvertFrom-Json
    Write-Host "✅ CONNECTED" -ForegroundColor Green
    Write-Host "   Provider: MongoDB Atlas (Cloud)" -ForegroundColor Gray
    Write-Host "   Shared by: localhost & production" -ForegroundColor Gray
} catch {
    Write-Host "❌ CONNECTION ISSUE" -ForegroundColor Red
}

# SUMMARY
Write-Host "`n`n📊 SUMMARY" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════`n" -ForegroundColor Gray

$localRunning = $false
try {
    Invoke-WebRequest -Uri "http://localhost:5000/api/health" -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop | Out-Null
    Invoke-WebRequest -Uri "http://localhost:5173" -Method Head -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop | Out-Null
    $localRunning = $true
} catch {}

if ($localRunning) {
    Write-Host "✅ Local development ready!" -ForegroundColor Green
    Write-Host "   → Open: http://localhost:5173`n" -ForegroundColor White
} else {
    Write-Host "⚠️  Local servers not running" -ForegroundColor Yellow
    Write-Host "   → Run: .\start-local.ps1`n" -ForegroundColor White
}

Write-Host "💡 Quick Actions:" -ForegroundColor Cyan
Write-Host "   • Start local: .\start-local.ps1" -ForegroundColor Gray
Write-Host "   • Check status: .\check-status.ps1" -ForegroundColor Gray
Write-Host "   • Stop servers: Close PowerShell windows`n" -ForegroundColor Gray

Write-Host "Press any key to close..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
