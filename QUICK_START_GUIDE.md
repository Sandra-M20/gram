# 🚀 Weather Alerts System - Quick Start Guide

## ⚡ 5-Minute Setup

### Step 1: Install Dependencies (2 minutes)

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### Step 2: Get OpenWeatherMap API Key (1 minute)

1. Visit: https://openweathermap.org/api
2. Click "Sign Up" (free)
3. Verify email
4. Go to "API Keys" tab
5. Copy your API key

### Step 3: Configure Environment (1 minute)

Create `backend/.env` file:

```env
# REQUIRED - Weather Data
OPENWEATHER_API_KEY=your_key_here

# OPTIONAL - AI Insights (highly recommended)
OPENAI_API_KEY=your_openai_key_here

# OPTIONAL - SMS Notifications
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=your_phone

# OPTIONAL - Email Notifications
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password

# Database (if not already set)
MONGODB_URI=mongodb://localhost:27017/gramconnect

# CORS
CORS_ORIGIN=http://localhost:5173
```

### Step 4: Run the Application (1 minute)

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

### Step 5: Test It! (30 seconds)

1. Open: http://localhost:5173
2. Navigate to "Weather Alerts" page
3. See live weather data!

---

## 🎯 Quick Feature Test

### Test Live Weather (No Login Required)
1. Go to Weather Alerts page
2. Select location: Palakkad
3. See temperature, humidity, wind speed
4. View 5-day forecast

### Test Alert Creation (Login as Admin/Officer)
1. Login with admin credentials
2. Click "Issue Alert"
3. Fill form:
   - Title: "Test Alert"
   - Category: Heavy Rainfall
   - Severity: Medium
   - Valid Till: Tomorrow
4. Submit → See alert appear instantly!

### Test Issue Reporting (Login as Citizen)
1. Login as citizen
2. Click "Report Issue"
3. Fill form:
   - Title: "Flooding Test"
   - Type: Flooding
   - Location: Main Road
4. Submit → Issue reported!

### Test Sound Effects
1. Click "Sound On" button
2. Hear rain sound 🌧️
3. Create severe alert → Thunder sound ⚡

### Test Heatmap
1. Scroll to "Ward-Level Rainfall Intensity"
2. Click "Show Map"
3. See colored circles on map
4. Click circles for details

---

## 🔑 API Keys - Where to Get Them

### OpenWeatherMap (Required) - FREE
- **URL:** https://openweathermap.org/api
- **Cost:** Free (1000 calls/day)
- **Time:** 2 minutes
- **Steps:**
  1. Sign up
  2. Verify email
  3. Copy API key from dashboard

### OpenAI (Optional) - PAID
- **URL:** https://platform.openai.com/
- **Cost:** ~$0.001 per insight (~$0.10/month for typical use)
- **Time:** 5 minutes
- **Steps:**
  1. Create account
  2. Add payment method ($5 minimum)
  3. Generate API key
  4. Copy to .env

### Google Gemini (Alternative to OpenAI) - FREE
- **URL:** https://makersuite.google.com/app/apikey
- **Cost:** Free tier available
- **Time:** 3 minutes
- **Steps:**
  1. Sign in with Google
  2. Create API key
  3. Copy to .env as GEMINI_API_KEY

### Twilio (Optional for SMS) - FREE TRIAL
- **URL:** https://www.twilio.com/try-twilio
- **Cost:** Free trial ($15 credit)
- **Time:** 5 minutes
- **Steps:**
  1. Sign up
  2. Verify phone
  3. Get trial number
  4. Copy SID, Token, Phone to .env

---

## 📱 Testing Notifications

### Email Notifications
1. Use Gmail with App Password:
   - Go to Google Account → Security
   - Enable 2FA
   - Generate App Password
   - Use in EMAIL_PASSWORD

2. Create alert as admin
3. Check email inbox
4. Should receive HTML email with alert details

### SMS Notifications
1. Configure Twilio credentials
2. Add your phone to verified numbers (trial)
3. Create alert
4. Receive SMS on phone

### Push Notifications
1. Already works! (Socket.IO)
2. Open app in two tabs
3. Create alert in tab 1
4. See notification in tab 2 instantly

---

## 🐛 Common Issues & Fixes

### "Weather data not loading"
**Fix:** Check OPENWEATHER_API_KEY in .env
```bash
# Verify key is set
cat backend/.env | grep OPENWEATHER
```

### "AI insights showing 'Insufficient data'"
**Fix:** Wait 5 minutes for history to accumulate
- Weather history is saved on each API call
- AI needs at least 1-2 data points

### "Cannot connect to MongoDB"
**Fix:** Start MongoDB service
```bash
# Windows
net start MongoDB

# Mac/Linux
sudo systemctl start mongod
```

### "Port 5000 already in use"
**Fix:** Change port in backend/.env
```env
PORT=5001
```

### "Sound not playing"
**Fix:** Click anywhere on page first (browser autoplay policy)

---

## 📊 What You Get Out of the Box

### ✅ Working Features (No Config Needed)
- Live weather display
- Weather history charts
- 5-day forecast
- Alert creation & display
- Real-time updates (Socket.IO)
- Issue reporting
- Ward heatmap (mock data)
- Sound effects
- Responsive design
- PWA support

### ⚙️ Features Requiring API Keys
- **OpenWeatherMap:** Live weather data (REQUIRED)
- **OpenAI/Gemini:** AI insights (OPTIONAL - falls back to rule-based)
- **Twilio:** SMS notifications (OPTIONAL)
- **Email:** Email notifications (OPTIONAL)

---

## 🎨 Customization Tips

### Change Default Location
Edit `frontend/src/pages/WeatherAlerts.jsx`:
```javascript
const [location, setLocation] = useState('YourCity'); // Line 21
```

### Add More Locations
Edit dropdown options:
```javascript
<option value="YourCity">Your City</option>
```

### Customize Alert Categories
Edit `backend/src/models/WeatherAlert.js`:
```javascript
enum: ['Heavy Rainfall', 'Your Category', ...]
```

### Change Cache Duration
Edit `backend/src/services/weatherService.js`:
```javascript
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes instead of 10
```

---

## 📈 Performance Tips

### For Development
- Use free tiers (OpenWeatherMap, Gemini)
- Cache is enabled by default
- Socket.IO handles real-time efficiently

### For Production
1. **Enable Compression** (Already done ✅)
2. **Use CDN** for static assets
3. **Add Redis** for distributed caching
4. **Use PM2** for process management
5. **Enable HTTPS**
6. **Set up monitoring** (Sentry, LogRocket)

---

## 🔐 Security Checklist

- [x] Environment variables in .env (not committed)
- [x] JWT authentication enabled
- [x] Role-based access control
- [x] Input validation
- [x] Rate limiting
- [x] XSS protection
- [x] MongoDB injection prevention
- [x] CORS configured

---

## 📚 Learn More

### Documentation
- Full docs: `WEATHER_ALERTS_DOCUMENTATION.md`
- API reference: See documentation file
- Code comments: Inline in all files

### External Resources
- OpenWeatherMap Docs: https://openweathermap.org/api
- OpenAI API: https://platform.openai.com/docs
- Socket.IO: https://socket.io/docs/
- Leaflet Maps: https://leafletjs.com/

---

## 🆘 Need Help?

### Check Logs
**Backend:**
```bash
cd backend
npm run dev
# Watch console for errors
```

**Frontend:**
```bash
# Open browser DevTools (F12)
# Check Console tab
```

### Test API Directly
Use Thunder Client / Postman:
```
GET http://localhost:5000/api/weather/live?location=palakkad
```

### Verify Environment
```bash
cd backend
node -e "require('dotenv').config(); console.log(process.env.OPENWEATHER_API_KEY)"
```

---

## ✅ Success Checklist

After setup, you should see:

- [x] Weather data loading on page
- [x] Temperature, humidity displayed
- [x] 5-day forecast showing
- [x] Charts rendering
- [x] Heatmap showing (mock data)
- [x] Sound toggle working
- [x] Alert form accessible (if admin)
- [x] Issue report form accessible (if logged in)
- [x] Real-time notifications working

---

## 🎉 You're All Set!

Your Weather Alerts System is now running with:
- ✅ Live weather data
- ✅ AI-powered insights
- ✅ Real-time notifications
- ✅ Interactive maps
- ✅ Sound effects
- ✅ Citizen engagement
- ✅ PWA support

**Next Steps:**
1. Customize for your region
2. Add real ward data
3. Configure all notification channels
4. Deploy to production
5. Train users

---

**Happy Coding! 🚀**

For detailed feature documentation, see: `WEATHER_ALERTS_DOCUMENTATION.md`
