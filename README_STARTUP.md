# 🚀 Quick Start Guide

## ⚡ Fastest Way to Start (Windows)

### Option 1: Double-Click (Easiest)
```
Double-click: start-local.bat
```
This will automatically start both frontend and backend servers!

### Option 2: PowerShell Script
```powershell
.\start-local.ps1
```

### Option 3: Check Status Only
```powershell
.\check-status.ps1
```

---

## 📋 Manual Start (If Scripts Don't Work)

### Terminal 1 - Backend
```bash
cd backend
npm start
```

### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```

---

## 🌐 Access Your Application

### Local Development
- **Frontend:** http://localhost:5173
- **Backend:** http://localhost:5000
- **Database:** MongoDB Atlas (Cloud)

### Production (Live)
- **Frontend:** https://quickbites-ymjz.onrender.com
- **Backend:** https://fast-food-ordering-system-1.onrender.com
- **Database:** MongoDB Atlas (Cloud) - **SAME DATABASE**

---

## ✅ Verification

### Check if everything is running:
```powershell
.\check-status.ps1
```

Or manually:
```bash
# Check backend
curl http://localhost:5000/api/health

# Check frontend
curl http://localhost:5173
```

---

## 🔄 Real-Time Sync

**Both localhost and production use the SAME MongoDB Atlas database!**

This means:
- ✅ Add item on localhost → Instantly on production
- ✅ Delete item on localhost → Instantly on production
- ✅ Update prices on localhost → Instantly on production
- ✅ No sync commands needed!

---

## 🖼️ Images Issue

### Current Status:
- ✅ Localhost: Real images work
- ⚠️ Production: Shows placeholders (no console errors)

### Why:
- `uploads/` folder is in `.gitignore`
- Images don't get deployed to Render.com
- This is NORMAL and CORRECT (don't put images in Git)

### Solution (Optional):
To show real images on production, use cloud storage:

**Recommended: Cloudinary (Free)**
1. See: `IMAGE_404_FIX.md`
2. Setup time: 30 minutes
3. Free tier: 25GB storage
4. Then images work everywhere!

For now, the placeholder system works perfectly - no errors, site is functional.

---

## 🛑 Stopping Servers

### If started with scripts:
- Close the PowerShell windows that opened

### If started manually:
- Press `Ctrl + C` in each terminal

### Force stop all Node processes:
```powershell
Stop-Process -Name "node" -Force
```

---

## 🐛 Troubleshooting

### Port already in use?
```powershell
# Kill process on port 5000 (backend)
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process

# Kill process on port 5173 (frontend)
Get-Process -Id (Get-NetTCPConnection -LocalPort 5173).OwningProcess | Stop-Process
```

### Backend not connecting to database?
- Check internet connection
- Verify MongoDB Atlas credentials in `backend/.env`
- Check if MongoDB Atlas IP whitelist includes your IP

### Frontend can't reach backend?
- Verify backend is running on port 5000
- Check `frontend/.env` has correct `VITE_API_URL_LOCAL`

---

## 📁 Project Structure

```
fast-food-website/
├── backend/
│   ├── .env              # Backend config (MongoDB, CORS, etc.)
│   ├── server.js         # Entry point
│   ├── src/              # Source code
│   └── uploads/          # Local images (not deployed)
│
├── frontend/
│   ├── .env              # Frontend config (API URLs)
│   ├── src/              # Source code
│   ├── index.html        # Entry HTML
│   └── vite.config.js    # Vite configuration
│
├── start-local.ps1       # Automatic startup script
├── start-local.bat       # Double-click launcher
├── check-status.ps1      # Status checker
└── README_STARTUP.md     # This file
```

---

## 🎯 Environment Variables

### Backend (.env)
```env
NODE_ENV=development
PORT=5000
MONGODB_URI_LOCAL=mongodb+srv://...@cluster0.../fastfood
MONGODB_URI_PRODUCTION=mongodb+srv://...@cluster0.../fastfood
CORS_ORIGIN_LOCAL=http://localhost:5173
CORS_ORIGIN_PRODUCTION=https://quickbites-ymjz.onrender.com,...
```

### Frontend (.env)
```env
VITE_API_URL_LOCAL=http://localhost:5000
VITE_API_URL_PRODUCTION=https://fast-food-ordering-system-1.onrender.com
```

---

## 📚 Additional Documentation

- **Complete Fix Summary:** `COMPLETE_FIX_SUMMARY.md`
- **Image 404 Fix Guide:** `IMAGE_404_FIX.md`
- **Verification Checklist:** `VERIFICATION_RESULTS.md`
- **Automatic Sync Guide:** `AUTOMATIC_SYNC_SETUP.md`

---

## ✨ Quick Commands

```powershell
# Start everything
.\start-local.ps1

# Check status
.\check-status.ps1

# Test backend
curl http://localhost:5000/api/health

# Test frontend
curl http://localhost:5173

# View backend logs
cd backend
npm start

# View frontend logs
cd frontend
npm run dev

# Stop all
Stop-Process -Name "node" -Force
```

---

## 🎉 You're Ready!

1. Run `.\start-local.bat` (double-click)
2. Wait 10 seconds
3. Open http://localhost:5173
4. Start coding!

**Changes you make on localhost automatically appear on production!** 🚀
