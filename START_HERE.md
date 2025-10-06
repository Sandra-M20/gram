# 🏛️ GramConnect - START HERE

## Welcome to GramConnect!

**GramConnect** is a complete, production-ready MERN stack application for Kerala Panchayat services. This guide will help you get started quickly.

---

## 🚀 Quick Start (5 Minutes)

### Step 1: Install Dependencies

**Backend:**
```bash
cd c:\Users\USER\OneDrive\Desktop\PROJS\GramConnect\backend
npm install
```

**Frontend (New Terminal):**
```bash
cd c:\Users\USER\OneDrive\Desktop\PROJS\GramConnect\frontend
npm install
```

### Step 2: Start MongoDB
```bash
# Windows
net start MongoDB

# Mac/Linux
sudo systemctl start mongod
```

### Step 3: Seed Demo Data
```bash
# In backend directory
npm run seed:users
npm run seed:jobs
```

### Step 4: Start Servers

**Backend:**
```bash
npm run dev
# Runs on http://localhost:5000
```

**Frontend (New Terminal):**
```bash
npm run dev
# Runs on http://localhost:5173
```

### Step 5: Login & Explore

Open browser: **http://localhost:5173**

**Demo Accounts:**
- **Admin**: 9000000001 / Admin@123
- **Officer**: 9000000002 / Officer@123
- **Citizen**: 9000000003 / Citizen@123
- **Employer**: 9000000004 / Employer@123

---

## 📚 Documentation Guide

### For First-Time Users
1. **START_HERE.md** ← You are here
2. **QUICKSTART.md** - Detailed 5-minute setup
3. **README.md** - Full project overview

### For Developers
1. **INSTALL.md** - Detailed installation guide
2. **API_DOCUMENTATION.md** - Complete API reference
3. **PROJECT_STRUCTURE.md** - File organization

### For Deployment
1. **DEPLOYMENT.md** - Production deployment guide
2. **CHANGELOG.md** - Version history

### For Project Managers
1. **PROJECT_SUMMARY.md** - Deliverables overview
2. **COMPLETION_SUMMARY.md** - Project completion report

---

## 🎯 What Can You Do?

### As Citizen (9000000003)
✅ Browse and apply for jobs  
✅ File complaints (road, waste, water, etc.)  
✅ Apply for building permits  
✅ Schedule waste pickups  
✅ View waste bin locations on map  
✅ Check weather alerts  

### As Officer (9000000002)
✅ Manage citizen complaints  
✅ Review and approve building permits  
✅ Manage waste pickups and bins  
✅ View analytics  

### As Admin (9000000001)
✅ View system overview  
✅ Manage all users  
✅ View detailed analytics with charts  
✅ Access all system data  

### As Employer (9000000004)
✅ Post job openings  
✅ Edit and delete jobs  
✅ Review job applications  
✅ Manage applicants  

---

## 🎨 Features Highlights

### 🔐 Authentication
- JWT-based secure authentication
- Role-based access control
- Automatic token management

### 💼 Job Portal
- Search and filter jobs
- Apply with cover letter
- Track application status

### 📝 Complaint System
- File complaints by category
- Real-time status tracking
- Officer assignment

### 🏗️ Building Permits
- Online application
- Document upload
- Approval workflow

### ♻️ Waste Management
- Schedule pickups
- Interactive map with bin locations
- Fill level monitoring

### 🌦️ Weather Alerts
- Current weather
- 5-day forecast
- Emergency alerts

### 📊 Analytics
- System statistics
- Visual charts (Recharts)
- Performance metrics

---

## 🛠️ Tech Stack

**Frontend:**
- React 18
- React Router 6
- Axios
- Recharts (charts)
- Leaflet (maps)
- React Toastify (notifications)

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- bcryptjs (password hashing)

**Styling:**
- Custom CSS with variables
- Kerala blue-white theme
- Fully responsive

---

## 📁 Project Structure

```
GramConnect/
├── backend/          # Node.js + Express API
│   ├── src/
│   │   ├── models/   # 7 database models
│   │   ├── routes/   # 6 route files (30+ endpoints)
│   │   └── server.js
│   └── seed/         # Demo data scripts
│
├── frontend/         # React 18 application
│   └── src/
│       ├── components/  # 3 reusable components
│       ├── pages/       # 18 pages
│       └── App.jsx
│
└── docs/            # 10 documentation files
```

---

## 🎓 Learning Path

### Beginner
1. Run the application
2. Test with demo accounts
3. Explore all features
4. Read README.md

### Intermediate
1. Review code structure
2. Understand API endpoints
3. Modify UI styles
4. Add simple features

### Advanced
1. Deploy to production
2. Add new modules
3. Integrate external APIs
4. Scale the application

---

## 🔧 Common Tasks

### Add a New User
```bash
# Use Register page in browser
# Or add directly to MongoDB
```

### Reset Database
```bash
# Drop database
mongosh
use gramconnect
db.dropDatabase()

# Re-seed
npm run seed:users
npm run seed:jobs
```

### Change Theme Colors
Edit `frontend/src/index.css`:
```css
:root {
  --primary-blue: #0b5ed7;  /* Change this */
}
```

### Add New Page
1. Create `NewPage.jsx` in `frontend/src/pages/`
2. Add route in `App.jsx`
3. Add nav link in `Navbar.jsx`

---

## 🐛 Troubleshooting

### MongoDB not connecting?
```bash
# Check if MongoDB is running
mongosh

# Start MongoDB service
net start MongoDB  # Windows
sudo systemctl start mongod  # Linux
```

### Port already in use?
```bash
# Backend (5000)
# Change PORT in backend/.env

# Frontend (5173)
# Vite will auto-increment to 5174
```

### CORS errors?
Check `CORS_ORIGIN` in `backend/.env` matches frontend URL

### Seed script fails?
Ensure MongoDB is running and `MONGO_URI` in `.env` is correct

---

## 📞 Need Help?

### Documentation
- **QUICKSTART.md** - Fast setup guide
- **INSTALL.md** - Detailed installation
- **API_DOCUMENTATION.md** - API reference
- **DEPLOYMENT.md** - Deployment guide

### Check Logs
- **Backend**: Terminal running `npm run dev`
- **Frontend**: Browser console (F12)
- **MongoDB**: MongoDB logs

---

## 🚀 Next Steps

### Immediate
1. ✅ Run the application
2. ✅ Test all user roles
3. ✅ Explore features
4. ✅ Read documentation

### Short Term
1. Customize branding
2. Modify theme colors
3. Add your data
4. Test thoroughly

### Long Term
1. Deploy to production
2. Add new features
3. Scale as needed
4. Maintain and update

---

## 🎯 Project Stats

- **Total Files**: 55+
- **Lines of Code**: 7,000+
- **Documentation**: 2,500+ lines
- **API Endpoints**: 30+
- **Pages**: 18
- **User Roles**: 4
- **Modules**: 7

---

## 🏆 What Makes This Special?

✅ **Complete MERN Stack** - Full-featured application  
✅ **Production Ready** - Security, error handling, optimization  
✅ **Well Documented** - 10 comprehensive guides  
✅ **Role-Based** - 4 distinct user workflows  
✅ **Responsive** - Mobile, tablet, desktop  
✅ **Modern UI** - Kerala e-governance theme  
✅ **Easy Setup** - 5-minute installation  
✅ **Demo Data** - Ready to test immediately  

---

## 📋 Quick Reference

### Demo Credentials
| Role | Phone | Password |
|------|-------|----------|
| Admin | 9000000001 | Admin@123 |
| Officer | 9000000002 | Officer@123 |
| Citizen | 9000000003 | Citizen@123 |
| Employer | 9000000004 | Employer@123 |

### URLs
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:5000
- **API**: http://localhost:5000/api

### Commands
```bash
# Backend
npm install          # Install dependencies
npm run dev          # Start dev server
npm run seed:users   # Seed users
npm run seed:jobs    # Seed jobs

# Frontend
npm install          # Install dependencies
npm run dev          # Start dev server
npm run build        # Production build
```

---

## 🎉 You're All Set!

GramConnect is ready to use. Start exploring and building amazing features!

**Happy Coding! 🚀**

---

**Project**: GramConnect - Kerala Panchayat Citizen Portal  
**Version**: 1.0.0  
**Status**: Production Ready  
**License**: MIT  
**Created**: 2024-10-06
