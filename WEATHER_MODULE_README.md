# 🌦️ Weather Alert Module - Complete Documentation

## Overview
The Weather Alert Module is a comprehensive real-time weather monitoring and alert system for GramConnect, designed specifically for Kerala Panchayats. It provides live weather data, AI-powered insights, and instant notifications to citizens.

---

## 🎯 Features Implemented

### Backend Features

#### 1. **Live Weather Data Integration** ✅
- **Endpoint**: `GET /api/weather/live?location=palakkad`
- OpenWeatherMap API integration
- 10-minute caching to reduce API load
- Returns: temperature, humidity, wind speed, rainfall chance, condition

#### 2. **Weather Forecast** ✅
- **Endpoint**: `GET /api/weather/forecast?location=palakkad`
- 5-day weather forecast with 3-hour intervals
- Detailed metrics for each forecast period

#### 3. **Panchayat Weather Alerts** ✅
- **Endpoint**: `POST /api/weather/alerts` (Admin/Officer only)
- Fields: title, description, severity, location, ward, validTill, category, coordinates, image
- Categories:
  - Heavy Rainfall
  - Cyclone Warning
  - Flood Alert
  - Heatwave
  - Public Advisory
  - Thunderstorm
  - Other
- Severity levels: low, medium, high, severe
- Auto-deactivation of expired alerts

#### 4. **Fetch Active Alerts** ✅
- **Endpoint**: `GET /api/weather/alerts?ward=10`
- Filter by ward and severity
- Returns only active alerts (not expired)

#### 5. **Notification Broadcasting** ✅
- **SMS Notifications**: Via Twilio
- **Email Notifications**: Via Nodemailer with HTML templates
- **Push Notifications**: Via Socket.IO for real-time updates
- Automatic broadcast to all affected users when alert is created

#### 6. **AI Insight Generator** ✅
- **Endpoint**: `GET /api/weather/insights?location=palakkad&ward=10`
- Uses Google Gemini AI (with rule-based fallback)
- Generates:
  - Weather summary (English + Malayalam)
  - Risk level assessment
  - Rainfall trends
  - Safety recommendations
  - 3-day forecast insights

#### 7. **Historical Weather Data** ✅
- **Endpoint**: `GET /api/weather/history?location=palakkad&period=7days`
- Stores weather data every hour
- Auto-deletion after 30 days (TTL index)
- Used for analytics and trend analysis

#### 8. **Weather Statistics** ✅
- **Endpoint**: `GET /api/weather/stats` (Admin/Officer only)
- Total alerts count
- Active alerts count
- Alerts by severity and category
- Recent alerts list

#### 9. **Risk Assessment** ✅
- **Endpoint**: `GET /api/weather/risk-assessment?ward=10`
- Calculates risk scores for:
  - Flooding
  - Heatwave
  - Storm conditions
- Provides overall risk level and recommendations

---

### Frontend Features

#### 1. **Citizen Dashboard View** ✅
- **Live Weather Card**: 
  - Large temperature display
  - Current condition with animated icons
  - Humidity, wind speed, feels-like, rain chance
  - Beautiful gradient background
  
- **Active Alerts Display**:
  - Color-coded severity badges (green/yellow/orange/red)
  - Pulsing animation for severe alerts
  - Category icons and detailed information
  - Location and ward filtering

- **AI Insights Section**:
  - Risk level assessment with color coding
  - Weather trends
  - Safety recommendations in English & Malayalam
  - Forecast summary

- **Interactive Map** (Leaflet):
  - Shows affected wards
  - Location markers for alerts
  - Circle overlays for impact zones

#### 2. **Officer/Admin View** ✅
- **Alert Creation Form**:
  - Title, description, category, severity
  - Location and ward selection
  - Valid till date/time picker
  - Image upload support
  - Coordinate input for precise location

- **Weather Analytics Charts** (Recharts):
  - Temperature trends (last 24 hours)
  - Humidity levels
  - Rainfall data (bar chart)
  - Area charts with gradients

- **5-Day Forecast**:
  - Daily weather cards
  - Temperature, condition, rain chance
  - Weather icons

#### 3. **Real-time Updates** ✅
- **Socket.IO Integration**:
  - Instant alert notifications
  - Animated alert popups
  - Auto-refresh of alerts list
  - Connection status monitoring

- **Alert Animations**:
  - Framer Motion animations
  - Severity-based emoji animations (⚡/🌧️)
  - Smooth transitions and fade-ins

#### 4. **Responsive Design** ✅
- Mobile-first approach
- Grid layouts (2, 3, 4, 5 columns)
- Flexible card components
- Touch-friendly interface

#### 5. **PWA Support** ✅
- Service worker for offline functionality
- Push notification support
- Background sync for weather data
- Severity-based vibration patterns
- Notification actions (View/Dismiss)

---

## 📁 File Structure

### Backend
```
backend/
├── src/
│   ├── models/
│   │   ├── WeatherAlert.js          # Alert schema with validation
│   │   └── WeatherHistory.js        # Historical data schema
│   ├── routes/
│   │   └── weatherRoutes.js         # All weather endpoints
│   ├── services/
│   │   ├── weatherService.js        # OpenWeatherMap integration
│   │   ├── weatherNotificationService.js  # SMS/Email/Push
│   │   └── weatherAIService.js      # AI insights generation
│   └── server.js                    # Updated with weather routes
```

### Frontend
```
frontend/
├── src/
│   └── pages/
│       └── WeatherAlerts.jsx        # Complete weather UI
└── public/
    └── sw.js                        # Enhanced service worker
```

---

## 🔧 Setup Instructions

### 1. Backend Setup

#### Install Dependencies (if needed)
```bash
cd backend
npm install axios
```

#### Configure Environment Variables
Add to your `.env` file:
```env
# OpenWeatherMap API (Required)
OPENWEATHER_API_KEY=your_api_key_here

# Twilio (Optional - for SMS)
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=+1234567890

# Email (Optional - for email notifications)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password

# AI (Optional - for enhanced insights)
GEMINI_API_KEY=your_gemini_api_key
```

#### Get OpenWeatherMap API Key
1. Go to https://openweathermap.org/api
2. Sign up for free account
3. Generate API key (Free tier: 1000 calls/day)
4. Add to `.env` file

### 2. Frontend Setup

#### Install Dependencies (if needed)
```bash
cd frontend
npm install framer-motion recharts react-leaflet leaflet socket.io-client
```

#### Configure API URL
Create/update `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Start the Application

#### Terminal 1 - Backend
```bash
cd backend
npm run dev
```

#### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```

---

## 🚀 API Endpoints Reference

### Public Endpoints

| Method | Endpoint | Description | Query Params |
|--------|----------|-------------|--------------|
| GET | `/api/weather/live` | Get live weather data | `location` (default: Palakkad) |
| GET | `/api/weather/forecast` | Get 5-day forecast | `location` |
| GET | `/api/weather/alerts` | Get active alerts | `ward`, `severity`, `limit` |
| GET | `/api/weather/alerts/:id` | Get single alert | - |
| GET | `/api/weather/history` | Get weather history | `location`, `ward`, `period` |
| GET | `/api/weather/insights` | Get AI insights | `location`, `ward` |
| GET | `/api/weather/risk-assessment` | Get risk assessment | `ward` (required) |

### Protected Endpoints (Admin/Officer)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/weather/alerts` | Create new alert | Yes |
| PUT | `/api/weather/alerts/:id` | Update alert | Yes |
| DELETE | `/api/weather/alerts/:id` | Delete alert | Yes |
| GET | `/api/weather/stats` | Get statistics | Yes |

---

## 📊 Data Models

### WeatherAlert Schema
```javascript
{
  title: String (required),
  description: String (required),
  category: Enum (required),
  severity: Enum (required),
  location: String (required),
  ward: String,
  coordinates: { lat: Number, lng: Number },
  issuedBy: ObjectId (User),
  validTill: Date (required),
  image: String,
  isActive: Boolean,
  notificationsSent: { sms, email, push },
  affectedUsers: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### WeatherHistory Schema
```javascript
{
  location: String,
  ward: String,
  temperature: Number,
  feelsLike: Number,
  humidity: Number,
  windSpeed: Number,
  condition: String,
  rainfall: Number,
  rainfallChance: Number,
  recordedAt: Date
}
```

---

## 🔔 Notification System

### SMS Notifications (Twilio)
- Sent to all verified users
- Format: "🚨 [SEVERITY] ALERT\n[Title]\n[Description]\nValid till: [Date]"
- Character limit: 160 (standard SMS)

### Email Notifications (Nodemailer)
- HTML template with gradient header
- Severity-based color coding
- Includes:
  - Alert details
  - Location and ward
  - Safety guidelines
  - GramConnect branding

### Push Notifications (Socket.IO)
- Real-time broadcast to all connected clients
- Event: `weather_alert`
- Payload includes full alert object
- Triggers toast notification + animation

### PWA Push Notifications
- Service worker handles push events
- Severity-based vibration patterns:
  - Severe: [300, 100, 300, 100, 300]
  - High: [200, 100, 200]
  - Medium: [200, 100]
  - Low: [100]
- Action buttons: View Details / Dismiss

---

## 🎨 UI Components

### Color Scheme
- **Low**: Green (#10b981)
- **Medium**: Yellow (#f59e0b)
- **High**: Orange (#f97316)
- **Severe**: Red (#ef4444)

### Weather Icons
- Clear: ☀️
- Clouds: ☁️
- Rain: 🌧️
- Thunderstorm: ⛈️
- Drizzle: 🌦️
- Snow: ❄️
- Mist/Fog: 🌫️

### Category Icons
- Heavy Rainfall: 🌧️
- Cyclone Warning: 🌀
- Flood Alert: 🌊
- Heatwave: 🌡️
- Public Advisory: 📢
- Thunderstorm: ⛈️

---

## 🧪 Testing Guide

### Test Live Weather
```bash
curl http://localhost:5000/api/weather/live?location=Palakkad
```

### Test Create Alert (with auth token)
```bash
curl -X POST http://localhost:5000/api/weather/alerts \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Heavy Rainfall Alert",
    "description": "Heavy rainfall expected in next 24 hours",
    "category": "Heavy Rainfall",
    "severity": "high",
    "location": "Palakkad",
    "ward": "10",
    "validTill": "2025-10-09T23:59:59"
  }'
```

### Test Get Alerts
```bash
curl http://localhost:5000/api/weather/alerts?ward=10
```

### Test AI Insights
```bash
curl http://localhost:5000/api/weather/insights?location=Palakkad
```

---

## 🐛 Troubleshooting

### Issue: Weather data not loading
- **Solution**: Check if `OPENWEATHER_API_KEY` is set in `.env`
- Verify API key is valid at https://openweathermap.org
- Check API quota (free tier: 1000 calls/day)

### Issue: Notifications not sending
- **SMS**: Verify Twilio credentials and phone number format
- **Email**: Check email service and app password
- **Push**: Ensure Socket.IO connection is established

### Issue: AI insights not working
- **Solution**: Add `GEMINI_API_KEY` to `.env`
- System will fallback to rule-based insights if AI unavailable

### Issue: Charts not displaying
- **Solution**: Ensure `recharts` is installed
- Check if history data exists (wait 1 hour for data collection)

### Issue: Map not showing
- **Solution**: Ensure `leaflet` CSS is imported
- Check if coordinates are provided in alert

---

## 📈 Performance Optimizations

1. **Weather API Caching**: 10-minute TTL reduces API calls
2. **Database Indexing**: Optimized queries on ward, severity, validTill
3. **Auto-cleanup**: TTL index removes old history (30 days)
4. **Lazy Loading**: Charts load only when data available
5. **Socket.IO**: Efficient real-time updates without polling
6. **Service Worker**: Offline support and background sync

---

## 🔐 Security Features

1. **Authentication**: Protected routes require JWT token
2. **Authorization**: Only admin/officer can create alerts
3. **Input Validation**: Mongoose schema validation
4. **Rate Limiting**: Prevent API abuse (if configured)
5. **CORS**: Configured for specific origins
6. **Sanitization**: MongoDB injection prevention

---

## 🌐 Multilingual Support

The module supports **English** and **Malayalam**:
- AI insights provide bilingual summaries
- Safety recommendations in both languages
- Example: "കേരളത്തിൽ അടുത്ത 3 ദിവസങ്ങളിൽ ശക്തമായ മഴയ്ക്കുള്ള സാധ്യത"

---

## 📱 PWA Features

1. **Offline Mode**: Service worker caches weather data
2. **Push Notifications**: Native-like alert notifications
3. **Background Sync**: Updates data when connection restored
4. **Add to Home Screen**: Full-screen app experience
5. **Fast Loading**: Cached assets for instant load

---

## 🎯 Future Enhancements (Optional)

1. **Rainfall Sound Effects**: Toggleable ambient sounds
2. **Lottie Animations**: Animated weather icons
3. **Heatmap**: Ward-level rainfall intensity map
4. **Citizen Reports**: User-submitted weather/flood reports
5. **SMS Alerts**: Direct SMS to citizens (requires Twilio setup)
6. **Voice Alerts**: Text-to-speech for accessibility
7. **Weather Widgets**: Embeddable widgets for other pages

---

## 📞 Support

For issues or questions:
1. Check this documentation
2. Review console logs (browser + server)
3. Verify environment variables
4. Check API quotas and credentials

---

## ✅ Checklist for Deployment

- [ ] Set `OPENWEATHER_API_KEY` in production `.env`
- [ ] Configure Twilio for SMS (optional)
- [ ] Configure email service (optional)
- [ ] Set `GEMINI_API_KEY` for AI insights (optional)
- [ ] Update `CORS_ORIGIN` for production domain
- [ ] Test all endpoints with production data
- [ ] Verify Socket.IO connection in production
- [ ] Register service worker in production
- [ ] Test push notifications on mobile devices
- [ ] Set up MongoDB indexes for performance
- [ ] Configure rate limiting for API protection

---

## 🎉 Module Complete!

The Weather Alert Module is now fully functional with:
- ✅ Live weather data from OpenWeatherMap
- ✅ AI-powered insights with Gemini
- ✅ Real-time alerts via Socket.IO
- ✅ SMS, Email, and Push notifications
- ✅ Historical data and analytics
- ✅ Beautiful, responsive UI
- ✅ PWA support with offline mode
- ✅ Admin/Officer alert management
- ✅ Citizen-friendly dashboard

**Total Files Created/Modified**: 8
**Lines of Code**: ~2500+
**APIs Integrated**: 3 (OpenWeatherMap, Gemini AI, Socket.IO)

---

**Built with ❤️ for Kerala Panchayats**
