# ⚡ Quick Start - GramConnect Enhanced

## 🚀 5-Minute Setup

### Prerequisites
- Node.js v16+ installed
- MongoDB running (local or Atlas)
- Git installed

### Step 1: Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

### Step 2: Configure Environment

**Backend `.env`:**
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/gramconnect
JWT_SECRET=your_super_secret_key_minimum_32_characters_long
CORS_ORIGIN=http://localhost:5173

# Optional: AI Features (add at least one)
OPENAI_API_KEY=sk-your-openai-key
# OR
GEMINI_API_KEY=your-gemini-key

# Optional: Email (for OTP and notifications)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password

# Optional: SMS (for OTP)
TWILIO_ACCOUNT_SID=your-sid
TWILIO_AUTH_TOKEN=your-token
TWILIO_PHONE_NUMBER=+1234567890
```

**Frontend `.env`:**
```env
VITE_API_URL=http://localhost:5000/api
```

### Step 3: Seed Database

```bash
cd backend
npm run seed:users
npm run seed:jobs
```

### Step 4: Start Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Step 5: Access Application

Open browser: **http://localhost:5173**

## 👤 Demo Accounts

| Role     | Phone      | Password    |
|----------|------------|-------------|
| Admin    | 9000000001 | Admin@123   |
| Officer  | 9000000002 | Officer@123 |
| Citizen  | 9000000003 | Citizen@123 |
| Employer | 9000000004 | Employer@123|

## 🎯 Test New Features

### 1. AI Chatbot "Coco"
1. Click chatbot icon (bottom right)
2. Ask: "How to apply for certificate?"
3. Try voice input (microphone button)
4. Switch language (EN ⟷ മല)

### 2. Calamity Reporting
1. Login as Citizen
2. Navigate to: **Services → Calamity Report**
3. Fill form and submit
4. Check AI-generated summary

### 3. Certificate Request
1. Go to: **Services → Certificates**
2. Select certificate type
3. Fill application
4. Submit with AI verification

### 4. Real-Time Notifications
1. Click bell icon (top right)
2. Perform actions (submit complaint, etc.)
3. See real-time updates
4. Mark as read/delete

### 5. PWA Features
**On Mobile:**
1. Open in Chrome
2. Menu → "Add to Home Screen"
3. Open as standalone app
4. Test offline mode

## 🔧 Optional: API Keys Setup

### OpenAI (Recommended)
1. Visit: https://platform.openai.com/
2. Sign up / Login
3. Go to API Keys
4. Create new key
5. Add to `.env`: `OPENAI_API_KEY=sk-...`

### Google Gemini (Alternative)
1. Visit: https://makersuite.google.com/app/apikey
2. Create API key
3. Add to `.env`: `GEMINI_API_KEY=...`

### Twilio (SMS OTP)
1. Visit: https://www.twilio.com/
2. Sign up for free trial
3. Get credentials
4. Add to `.env`

### Gmail (Email OTP)
1. Enable 2FA on Gmail
2. Generate App Password
3. Add to `.env`

## 📱 Features Overview

### ✅ Working Without API Keys
- Basic chatbot (rule-based)
- All CRUD operations
- Dashboards and analytics
- Maps and charts
- Animations
- PWA features

### 🚀 Enhanced With API Keys
- **OpenAI/Gemini**: Smart chatbot, AI insights
- **Twilio**: SMS OTP verification
- **Gmail**: Email OTP and notifications

## 🐛 Troubleshooting

### Backend Won't Start
```bash
# Check MongoDB
mongod --version

# Check port
netstat -ano | findstr :5000

# Clear node_modules
rm -rf node_modules
npm install
```

### Frontend Won't Start
```bash
# Check Node version
node --version  # Should be 16+

# Clear cache
npm cache clean --force
rm -rf node_modules
npm install
```

### Chatbot Not Working
- Check if AI API key is set
- Verify API key validity
- Check browser console for errors
- Fallback responses should still work

### Database Connection Error
```bash
# Start MongoDB
net start MongoDB  # Windows
sudo systemctl start mongod  # Linux

# Or use MongoDB Atlas
# Update MONGO_URI in .env
```

### CORS Error
- Verify `CORS_ORIGIN` in backend `.env`
- Should match frontend URL
- Default: `http://localhost:5173`

## 📚 Next Steps

1. **Explore Features**: Try all modules
2. **Customize**: Edit colors, content
3. **Add Data**: Create more jobs, complaints
4. **Test Mobile**: Responsive design
5. **Deploy**: Follow deployment guide

## 📖 Documentation

- **Full Guide**: `IMPLEMENTATION_GUIDE.md`
- **AI Features**: `AI_FEATURES_GUIDE.md`
- **Features List**: `FEATURES_CHECKLIST.md`
- **API Docs**: `API_DOCUMENTATION.md`

## 🎉 You're Ready!

The platform is now running with:
- ✅ AI-powered chatbot
- ✅ Real-time notifications
- ✅ Animated UI
- ✅ PWA support
- ✅ Enhanced services

**Enjoy building Kerala's digital future! 🚀**

---

**Need Help?**
- Check documentation files
- Review console errors
- Test with demo accounts
- Verify environment variables
