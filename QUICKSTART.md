# 🚀 Quick Start Guide - GramConnect

## Prerequisites Check
- ✅ Node.js installed (v16+): `node --version`
- ✅ MongoDB running: `mongod --version`
- ✅ npm installed: `npm --version`

## 5-Minute Setup

### Step 1: Install Backend Dependencies
```bash
cd backend
npm install
```

### Step 2: Seed Demo Data
```bash
npm run seed:users
npm run seed:jobs
```

**Output**: You should see demo users and jobs created.

### Step 3: Start Backend Server
```bash
npm run dev
```

**Expected**: Server running on `http://localhost:5000`

### Step 4: Install Frontend Dependencies (New Terminal)
```bash
cd frontend
npm install
```

### Step 5: Start Frontend
```bash
npm run dev
```

**Expected**: Frontend running on `http://localhost:5173`

### Step 6: Login & Test

Open browser: `http://localhost:5173`

**Test Accounts**:
- **Admin**: 9000000001 / Admin@123
- **Officer**: 9000000002 / Officer@123
- **Citizen**: 9000000003 / Citizen@123
- **Employer**: 9000000004 / Employer@123

## 🎯 What to Test

### As Citizen (9000000003)
1. ✅ View service cards on home page
2. ✅ Browse job portal
3. ✅ Apply for a job
4. ✅ File a complaint
5. ✅ Apply for building permit
6. ✅ Schedule waste pickup
7. ✅ Check weather alerts

### As Officer (9000000002)
1. ✅ View dashboard stats
2. ✅ Manage complaints (update status)
3. ✅ Review building permits
4. ✅ Manage waste pickups
5. ✅ Add waste bin locations

### As Admin (9000000001)
1. ✅ View system analytics
2. ✅ See all users
3. ✅ View charts and reports

### As Employer (9000000004)
1. ✅ Post new job
2. ✅ Edit/delete jobs
3. ✅ View applications

## 🔧 Troubleshooting

### MongoDB Connection Error
```bash
# Start MongoDB service
# Windows: net start MongoDB
# Mac/Linux: sudo systemctl start mongod
```

### Port Already in Use
```bash
# Backend (5000)
# Kill process: taskkill /F /IM node.exe (Windows)
# Or change PORT in backend/.env

# Frontend (5173)
# Vite will auto-increment to 5174
```

### CORS Error
- Check `CORS_ORIGIN` in backend/.env matches frontend URL
- Default: `http://localhost:5173`

### Seed Script Fails
```bash
# Ensure MongoDB is running
# Check MONGO_URI in backend/.env
# Default: mongodb://localhost:27017/gramconnect
```

## 📱 Mobile Testing

1. Find your local IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
2. Update backend/.env: `CORS_ORIGIN=http://YOUR_IP:5173`
3. Access from phone: `http://YOUR_IP:5173`

## 🎨 UI Features to Explore

- **Active Navigation**: Click different pages - active page highlighted in blue
- **Responsive Design**: Resize browser to see mobile/tablet layouts
- **Modals**: Apply for jobs, review permits
- **Maps**: Waste bin locations (Leaflet integration)
- **Charts**: Admin analytics (Recharts)
- **Toasts**: Success/error notifications
- **Loading States**: Spinners while fetching data

## 📊 Sample Data

After seeding:
- **4 Users** (admin, officer, citizen, employer)
- **5 Jobs** (various categories)
- **0 Complaints** (create your own)
- **0 Permits** (create your own)
- **0 Waste Pickups** (create your own)

## 🔐 Security Notes

- JWT tokens stored in localStorage
- Passwords hashed with bcryptjs
- Protected routes on frontend & backend
- Role-based access control enforced

## 🎯 Next Steps

1. **Customize**: Edit colors in `frontend/src/index.css`
2. **Add Features**: Extend models and routes
3. **Deploy**: Follow README deployment section
4. **Test**: Write unit tests for critical paths

## 📞 Need Help?

- Check `README.md` for detailed documentation
- Review API endpoints in README
- Check browser console for errors
- Check backend terminal for server errors

---

**Happy Coding! 🚀**
