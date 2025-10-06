# 🏛️ GramConnect – Kerala Panchayat Citizen Portal

A complete **MERN stack** application inspired by K-SMART, providing a comprehensive digital platform for Kerala Panchayat services. Features role-based access (Admin, Officer, Citizen, Employer), job portal, complaint management, building permits, waste management, and weather alerts.

## ✨ Features

### 🎯 Role-Based Access Control
- **Admin**: System overview, user management, analytics
- **Officer**: Complaint management, permit approvals, waste collection
- **Citizen**: Access all services (jobs, complaints, permits, waste, weather)
- **Employer**: Post jobs, manage applications

### 📋 Core Modules
- **Job Portal**: Search jobs, apply, manage postings
- **Complaint System**: File and track complaints (road, waste, water, electricity)
- **Building Permits**: Apply and track permit applications
- **Waste Management**: Schedule pickups, view bin locations with map
- **Weather Alerts**: Real-time weather updates and disaster alerts
- **Analytics Dashboard**: Charts and insights for admins

### 🎨 Design
- Blue and white Kerala e-governance theme
- Fully responsive (mobile, tablet, desktop)
- Active navigation highlighting
- Global CSS variables and reusable components
- Modern UI with smooth transitions

## 🛠️ Tech Stack

### Frontend
- React 18
- React Router 6
- Axios
- Recharts (analytics)
- Leaflet (maps)
- React Toastify (notifications)
- Vite (build tool)

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- bcryptjs (password hashing)
- CORS enabled

## 📁 Project Structure

```
GramConnect/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Job.js
│   │   │   ├── Application.js
│   │   │   ├── Complaint.js
│   │   │   ├── BuildingPermit.js
│   │   │   └── Waste.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── jobs.js
│   │   │   ├── buildingPermits.js
│   │   │   ├── complaints.js
│   │   │   ├── waste.js
│   │   │   └── admin.js
│   │   └── server.js
│   ├── seed/
│   │   ├── seedUsers.js
│   │   └── seedJobs.js
│   ├── .env
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── Navbar.css
    │   │   └── ProtectedRoute.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Home.jsx
    │   │   ├── JobPortal.jsx
    │   │   ├── ComplaintForm.jsx
    │   │   ├── BuildingPermit.jsx
    │   │   ├── WasteManagement.jsx
    │   │   ├── WeatherAlerts.jsx
    │   │   ├── AdminDashboard.jsx
    │   │   ├── AdminUsers.jsx
    │   │   ├── AdminAnalytics.jsx
    │   │   ├── OfficerDashboard.jsx
    │   │   ├── OfficerComplaints.jsx
    │   │   ├── OfficerPermits.jsx
    │   │   ├── OfficerWaste.jsx
    │   │   ├── EmployerDashboard.jsx
    │   │   ├── EmployerJobs.jsx
    │   │   └── EmployerApplications.jsx
    │   ├── utils/
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone the Repository
```bash
cd c:\Users\USER\OneDrive\Desktop\PROJS\GramConnect
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment variables
# Edit .env file with your MongoDB URI and JWT secret

# Seed demo users
npm run seed:users

# Seed demo jobs
npm run seed:jobs

# Start backend server
npm run dev
```

Backend will run on `http://localhost:5000`

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend

# Install dependencies
npm install

# Start frontend dev server
npm run dev
```

Frontend will run on `http://localhost:5173`

## 👤 Demo Credentials

After running seed scripts, use these credentials:

| Role     | Phone       | Password      |
|----------|-------------|---------------|
| Admin    | 9000000001  | Admin@123     |
| Officer  | 9000000002  | Officer@123   |
| Citizen  | 9000000003  | Citizen@123   |
| Employer | 9000000004  | Employer@123  |

## 🔑 Environment Variables

### Backend (.env)
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/gramconnect
JWT_SECRET=your_secret_key_here
CORS_ORIGIN=http://localhost:5173
```

### Frontend (optional .env)
```env
VITE_API_URL=http://localhost:5000/api
```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)

### Jobs
- `GET /api/jobs` - List all jobs
- `POST /api/jobs` - Create job (employer/officer/admin)
- `GET /api/jobs/:id` - Get job details
- `PUT /api/jobs/:id` - Update job
- `DELETE /api/jobs/:id` - Delete job
- `POST /api/jobs/:id/apply` - Apply for job (citizen)
- `GET /api/jobs/:id/applications` - Get job applications

### Complaints
- `GET /api/complaints` - List complaints
- `POST /api/complaints` - Create complaint (citizen)
- `PUT /api/complaints/:id/assign` - Assign complaint (officer/admin)
- `PUT /api/complaints/:id/status` - Update status (officer/admin)
- `GET /api/complaints/analytics/summary` - Get analytics

### Building Permits
- `GET /api/building-permits` - List permits
- `POST /api/building-permits` - Submit permit (citizen)
- `PUT /api/building-permits/:id/status` - Update status (officer/admin)

### Waste Management
- `GET /api/waste/pickups` - List pickups
- `POST /api/waste/pickups` - Schedule pickup (citizen)
- `PUT /api/waste/pickups/:id` - Update pickup (officer/admin)
- `GET /api/waste/bins` - List bins
- `POST /api/waste/bins` - Add bin (officer/admin)
- `PUT /api/waste/bins/:id` - Update bin
- `DELETE /api/waste/bins/:id` - Delete bin

### Admin
- `GET /api/admin/summary` - Get system summary (admin)
- `GET /api/admin/users` - List all users (admin)

## 🎨 UI Components

### Global CSS Classes
- `.btn` - Button styles (primary, secondary, success, danger, outline)
- `.card` - Card container with shadow
- `.form-input`, `.form-select`, `.form-textarea` - Form controls
- `.badge` - Status badges
- `.tabs` - Tab navigation
- `.grid`, `.grid-2`, `.grid-3`, `.grid-4` - Responsive grids
- `.spinner` - Loading spinner

### Color Scheme
- Primary Blue: `#0b5ed7`
- Success Green: `#198754`
- Danger Red: `#dc3545`
- Warning Yellow: `#ffc107`
- Background: `#f8f9fa`

## 📱 Responsive Design

- Mobile-first approach
- Breakpoints: 768px (tablet), 1024px (desktop)
- Touch-friendly buttons and navigation
- Collapsible navbar on mobile

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcryptjs
- Protected routes (frontend & backend)
- Role-based access control
- CORS configuration
- Input validation

## 🚀 Production Deployment

### Backend
```bash
cd backend
npm start
```

### Frontend
```bash
cd frontend
npm run build
# Deploy 'dist' folder to hosting service
```

### Recommended Hosting
- **Backend**: Render, Railway, Heroku
- **Frontend**: Vercel, Netlify
- **Database**: MongoDB Atlas

## 📝 Future Enhancements

- [ ] Email notifications
- [ ] SMS alerts
- [ ] Payment gateway integration
- [ ] Document upload (AWS S3)
- [ ] Real-time chat support
- [ ] Mobile app (React Native)
- [ ] Multi-language support (Malayalam, English)
- [ ] Advanced analytics with filters
- [ ] Export reports (PDF, Excel)

## 🤝 Contributing

Contributions are welcome! Please follow these steps:
1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

Built with ❤️ for Kerala Panchayat Digital Transformation

## 🙏 Acknowledgments

- Inspired by K-SMART (Kerala State Mobile Application for Real-time Tracking)
- Kerala Government e-Governance initiatives
- Open-source community

---

**Note**: This is a demo application for educational purposes. For production use, implement additional security measures, error handling, and testing.
