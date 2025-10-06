# 📦 Installation Guide - GramConnect

## System Requirements

- **Node.js**: v16.0.0 or higher
- **MongoDB**: v4.4 or higher
- **RAM**: Minimum 4GB
- **Disk Space**: 500MB free space
- **OS**: Windows, macOS, or Linux

## Installation Steps

### 1️⃣ Verify Prerequisites

```bash
# Check Node.js version
node --version
# Should output: v16.x.x or higher

# Check npm version
npm --version
# Should output: 8.x.x or higher

# Check MongoDB
mongod --version
# Should output: db version v4.4.x or higher
```

### 2️⃣ Start MongoDB

**Windows:**
```bash
net start MongoDB
```

**macOS/Linux:**
```bash
sudo systemctl start mongod
# OR
brew services start mongodb-community
```

**Verify MongoDB is running:**
```bash
# Connect to MongoDB shell
mongosh
# OR for older versions
mongo
```

### 3️⃣ Backend Installation

```bash
# Navigate to backend directory
cd c:\Users\USER\OneDrive\Desktop\PROJS\GramConnect\backend

# Install all dependencies
npm install

# Expected output:
# added 150+ packages in ~30s
```

**Dependencies installed:**
- express (^4.19.2)
- mongoose (^8.5.3)
- bcryptjs (^2.4.3)
- jsonwebtoken (^9.0.2)
- dotenv (^16.4.5)
- cors (^2.8.5)
- morgan (^1.10.0)
- nodemon (^3.1.4) [dev]

### 4️⃣ Configure Backend Environment

The `.env` file is already created with default values:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/gramconnect
JWT_SECRET=gramconnect_secret_key_2024_kerala_panchayat_portal
CORS_ORIGIN=http://localhost:5173
```

**For production, update:**
- `MONGO_URI` to your MongoDB Atlas connection string
- `JWT_SECRET` to a strong random string
- `CORS_ORIGIN` to your frontend domain

### 5️⃣ Seed Database

```bash
# Still in backend directory

# Seed demo users (Admin, Officer, Citizen, Employer)
npm run seed:users

# Expected output:
# MongoDB connected
# Seeded users: [
#   { id: '...', name: 'Admin User', role: 'admin', phone: '9000000001' },
#   { id: '...', name: 'Officer Kumar', role: 'officer', phone: '9000000002' },
#   { id: '...', name: 'Citizen Maya', role: 'citizen', phone: '9000000003' },
#   { id: '...', name: 'Employer Nair', role: 'employer', phone: '9000000004' }
# ]

# Seed demo jobs
npm run seed:jobs

# Expected output:
# MongoDB connected
# Seeded 5 jobs for employer Employer Nair
```

### 6️⃣ Start Backend Server

```bash
# Development mode (with auto-reload)
npm run dev

# Expected output:
# [nodemon] starting `node src/server.js`
# MongoDB connected
# Server running on port 5000
```

**Backend is now running at:** `http://localhost:5000`

### 7️⃣ Frontend Installation

**Open a NEW terminal window:**

```bash
# Navigate to frontend directory
cd c:\Users\USER\OneDrive\Desktop\PROJS\GramConnect\frontend

# Install all dependencies
npm install

# Expected output:
# added 200+ packages in ~45s
```

**Dependencies installed:**
- react (^18.3.1)
- react-dom (^18.3.1)
- react-router-dom (^6.24.1)
- axios (^1.7.2)
- recharts (^2.12.7)
- leaflet (^1.9.4)
- react-leaflet (^4.2.1)
- react-toastify (^10.0.5)
- vite (^5.3.3) [dev]

### 8️⃣ Start Frontend Server

```bash
# Still in frontend directory

# Development mode
npm run dev

# Expected output:
# VITE v5.3.3  ready in 500 ms
# ➜  Local:   http://localhost:5173/
# ➜  Network: use --host to expose
```

**Frontend is now running at:** `http://localhost:5173`

### 9️⃣ Access the Application

1. Open browser: `http://localhost:5173`
2. You should see the login page
3. Use demo credentials to login

## 🎯 Post-Installation Verification

### Test Backend API

```bash
# Test server health
curl http://localhost:5000

# Expected: "GramConnect API running"

# Test login endpoint
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"phone\":\"9000000001\",\"password\":\"Admin@123\"}"

# Expected: JSON with token and user data
```

### Test Frontend

1. ✅ Login page loads
2. ✅ Can login with demo credentials
3. ✅ Redirects to appropriate dashboard
4. ✅ Navigation works
5. ✅ Active page highlighted
6. ✅ Can logout

## 🔧 Troubleshooting

### Issue: MongoDB Connection Failed

**Error:** `MongooseServerSelectionError: connect ECONNREFUSED`

**Solution:**
```bash
# Ensure MongoDB is running
# Windows:
net start MongoDB

# Mac/Linux:
sudo systemctl start mongod
```

### Issue: Port 5000 Already in Use

**Error:** `Error: listen EADDRINUSE: address already in use :::5000`

**Solution:**
```bash
# Option 1: Kill the process
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:5000 | xargs kill -9

# Option 2: Change port in backend/.env
PORT=5001
```

### Issue: Port 5173 Already in Use

**Solution:**
Vite will automatically use the next available port (5174, 5175, etc.)

### Issue: npm install fails

**Error:** `ERESOLVE unable to resolve dependency tree`

**Solution:**
```bash
# Use legacy peer deps
npm install --legacy-peer-deps

# OR clear cache
npm cache clean --force
npm install
```

### Issue: Module not found errors

**Solution:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Issue: CORS errors in browser

**Solution:**
1. Check backend is running on port 5000
2. Verify `CORS_ORIGIN` in backend/.env matches frontend URL
3. Restart backend server after changing .env

### Issue: JWT token invalid

**Solution:**
1. Logout and login again
2. Clear browser localStorage
3. Check JWT_SECRET is same in .env

## 📱 Mobile/Network Testing

To test on mobile devices or other computers on your network:

```bash
# 1. Find your local IP address
# Windows:
ipconfig
# Look for IPv4 Address (e.g., 192.168.1.100)

# Mac/Linux:
ifconfig
# Look for inet address

# 2. Update backend/.env
CORS_ORIGIN=http://192.168.1.100:5173

# 3. Restart backend server

# 4. Start frontend with host flag
npm run dev -- --host

# 5. Access from mobile
# http://192.168.1.100:5173
```

## 🚀 Production Build

### Backend
```bash
cd backend
npm start
```

### Frontend
```bash
cd frontend
npm run build

# Output will be in 'dist' folder
# Deploy this folder to your hosting service
```

## 📊 Verify Installation Success

Run this checklist:

- [ ] MongoDB is running
- [ ] Backend server starts without errors
- [ ] Frontend dev server starts without errors
- [ ] Can access http://localhost:5173
- [ ] Login page displays correctly
- [ ] Can login with demo credentials
- [ ] Dashboard loads after login
- [ ] Navigation works
- [ ] Can create/view data (jobs, complaints, etc.)
- [ ] No console errors in browser
- [ ] No errors in backend terminal

## 🎉 Installation Complete!

You now have a fully functional GramConnect application running locally.

**Next Steps:**
1. Read `QUICKSTART.md` for testing guide
2. Read `README.md` for detailed documentation
3. Explore the application with different user roles
4. Start customizing for your needs

## 📞 Getting Help

If you encounter issues:
1. Check the troubleshooting section above
2. Review backend terminal for error messages
3. Check browser console for frontend errors
4. Verify all prerequisites are installed correctly
5. Ensure MongoDB is running

---

**Installation Time:** ~10-15 minutes
**Difficulty:** Easy
**Support:** Community-driven
