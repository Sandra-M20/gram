# 🚀 Weather Alert Module - Quick Start Guide

## ⚡ Get Started in 5 Minutes

### Step 1: Get OpenWeatherMap API Key (Required)
1. Visit: https://openweathermap.org/api
2. Click "Sign Up" (it's FREE!)
3. Verify your email
4. Go to "API Keys" section
5. Copy your API key

### Step 2: Configure Backend
```bash
cd backend
```

Add to your `.env` file:
```env
OPENWEATHER_API_KEY=paste_your_api_key_here
```

### Step 3: Start the Application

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

### Step 4: Test the Module

1. **Open Browser**: http://localhost:5173
2. **Login** as any user (citizen/officer/admin)
3. **Navigate** to Weather Alerts from the menu
4. **View** live weather data for Palakkad

---

## 🎯 Quick Test Scenarios

### For Citizens:
1. View live weather data
2. See active alerts (if any)
3. Check AI insights and recommendations
4. View weather history charts
5. Check 5-day forecast

### For Officers/Admins:
1. Click **"+ Issue Alert"** button
2. Fill in the form:
   - **Title**: "Heavy Rainfall Warning"
   - **Category**: Heavy Rainfall
   - **Severity**: High
   - **Description**: "Heavy rainfall expected in next 24 hours. Stay alert."
   - **Location**: Palakkad
   - **Ward**: 10
   - **Valid Till**: Select tomorrow's date
3. Click **"Issue Alert & Broadcast"**
4. Alert will be broadcast to all users via:
   - Real-time Socket.IO notification
   - Toast notification
   - Animation popup

---

## 🔧 Optional Configurations

### Enable SMS Notifications (Optional)
```env
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=+1234567890
```

### Enable Email Notifications (Optional)
```env
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

### Enable AI Insights (Optional)
```env
GEMINI_API_KEY=your_gemini_api_key
```
Get it from: https://makersuite.google.com/app/apikey

---

## 📍 Available Locations

Change location from dropdown:
- Palakkad (default)
- Thrissur
- Malappuram
- Kozhikode
- Kochi

Or add your own city in the dropdown!

---

## 🎨 Features You'll See

### Live Weather Card
- Current temperature with large display
- Weather condition with emoji icon
- Feels like, humidity, wind speed, rain chance
- Beautiful purple gradient background

### Active Alerts
- Color-coded by severity:
  - 🟢 Low (Green)
  - 🟡 Medium (Yellow)
  - 🟠 High (Orange)
  - 🔴 Severe (Red - with pulsing animation!)
- Category icons (🌧️ 🌀 🌊 🌡️)
- Full alert details with location and validity

### AI Insights
- Risk level assessment
- Weather trends
- Safety recommendations (English + Malayalam)
- Forecast summary

### Weather Charts
- Temperature trends (last 24 hours)
- Humidity levels
- Rainfall data
- Beautiful area and bar charts

### 5-Day Forecast
- Daily weather cards
- Temperature and condition
- Rain probability

---

## 🐛 Troubleshooting

### "Failed to fetch weather data"
- ✅ Check if `OPENWEATHER_API_KEY` is in `.env`
- ✅ Restart backend server after adding key
- ✅ Verify API key at https://openweathermap.org

### "No weather data available"
- ✅ Wait a few seconds for API response
- ✅ Check internet connection
- ✅ Try different location

### Charts not showing
- ✅ Wait 1 hour for historical data to accumulate
- ✅ Or manually trigger by refreshing multiple times

### Alerts not appearing
- ✅ Make sure you're logged in as officer/admin to create alerts
- ✅ Check that validTill date is in the future
- ✅ Verify Socket.IO connection in browser console

---

## 📱 Test on Mobile

1. Open http://YOUR_IP:5173 on mobile
2. Add to home screen (PWA)
3. Test push notifications
4. Check responsive design

---

## 🎉 You're All Set!

The Weather Alert Module is now running with:
- ✅ Live weather data
- ✅ Real-time alerts
- ✅ AI insights
- ✅ Beautiful UI
- ✅ Charts and analytics
- ✅ PWA support

**Need help?** Check `WEATHER_MODULE_README.md` for detailed documentation.

---

## 🔗 API Endpoints to Try

### Get Live Weather
```
GET http://localhost:5000/api/weather/live?location=Palakkad
```

### Get Alerts
```
GET http://localhost:5000/api/weather/alerts
```

### Get AI Insights
```
GET http://localhost:5000/api/weather/insights?location=Palakkad
```

### Get Weather History
```
GET http://localhost:5000/api/weather/history?location=Palakkad&period=7days
```

---

**Happy Weather Monitoring! 🌦️**
