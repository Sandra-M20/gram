# 🚀 Deployment Guide - GramConnect

This guide covers deploying GramConnect to production environments.

## 📋 Pre-Deployment Checklist

- [ ] All features tested locally
- [ ] Environment variables configured
- [ ] Database backup created
- [ ] Security review completed
- [ ] Performance optimization done
- [ ] Error handling verified
- [ ] Documentation updated

---

## 🗄️ Database Deployment (MongoDB Atlas)

### 1. Create MongoDB Atlas Account
1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for free tier
3. Create a new cluster

### 2. Configure Database
```bash
# 1. Create database user
Username: gramconnect_user
Password: <generate-strong-password>

# 2. Whitelist IP addresses
# Add: 0.0.0.0/0 (allow from anywhere)
# OR specific IPs for better security

# 3. Get connection string
mongodb+srv://gramconnect_user:<password>@cluster0.xxxxx.mongodb.net/gramconnect
```

### 3. Migrate Data
```bash
# Export from local MongoDB
mongodump --db gramconnect --out ./backup

# Import to Atlas
mongorestore --uri="mongodb+srv://..." --db gramconnect ./backup/gramconnect
```

---

## 🖥️ Backend Deployment

### Option 1: Render.com (Recommended - Free Tier)

#### Step 1: Prepare Repository
```bash
# Ensure .gitignore excludes .env and node_modules
cd backend
git init
git add .
git commit -m "Initial commit"
git push origin main
```

#### Step 2: Deploy on Render
1. Go to [render.com](https://render.com)
2. Sign up and create new Web Service
3. Connect your GitHub repository
4. Configure:
   - **Name**: gramconnect-backend
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free

#### Step 3: Environment Variables
Add in Render dashboard:
```env
PORT=5000
MONGO_URI=mongodb+srv://gramconnect_user:<password>@cluster0.xxxxx.mongodb.net/gramconnect
JWT_SECRET=<generate-strong-32-char-secret>
CORS_ORIGIN=https://your-frontend-domain.vercel.app
NODE_ENV=production
```

#### Step 4: Deploy
- Click "Create Web Service"
- Wait for deployment (5-10 minutes)
- Note your backend URL: `https://gramconnect-backend.onrender.com`

---

### Option 2: Railway.app

1. Go to [railway.app](https://railway.app)
2. Create new project from GitHub repo
3. Add environment variables
4. Deploy automatically

---

### Option 3: Heroku

```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
cd backend
heroku create gramconnect-backend

# Set environment variables
heroku config:set MONGO_URI=mongodb+srv://...
heroku config:set JWT_SECRET=your-secret
heroku config:set CORS_ORIGIN=https://your-frontend.vercel.app

# Deploy
git push heroku main

# Open app
heroku open
```

---

## 🌐 Frontend Deployment

### Option 1: Vercel (Recommended)

#### Step 1: Prepare for Production
```bash
cd frontend

# Create .env.production
echo "VITE_API_URL=https://gramconnect-backend.onrender.com/api" > .env.production

# Test build locally
npm run build
npm run preview
```

#### Step 2: Deploy to Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel

# Follow prompts:
# - Project name: gramconnect
# - Framework: Vite
# - Build command: npm run build
# - Output directory: dist

# Production deployment
vercel --prod
```

**Or use Vercel Dashboard:**
1. Go to [vercel.com](https://vercel.com)
2. Import GitHub repository
3. Configure:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Environment Variables**: `VITE_API_URL`
4. Deploy

---

### Option 2: Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
cd frontend
npm run build
netlify deploy --prod --dir=dist

# Or use drag-and-drop on netlify.com
```

**Netlify Configuration** (`netlify.toml`):
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

### Option 3: GitHub Pages

```bash
# Install gh-pages
npm install --save-dev gh-pages

# Add to package.json scripts
"predeploy": "npm run build",
"deploy": "gh-pages -d dist"

# Update vite.config.js
export default defineConfig({
  base: '/gramconnect/',
  // ... rest of config
})

# Deploy
npm run deploy
```

---

## 🔒 Production Security

### 1. Environment Variables
```env
# Backend
NODE_ENV=production
JWT_SECRET=<min-32-char-random-string>
MONGO_URI=<atlas-connection-string>
CORS_ORIGIN=https://your-frontend.vercel.app
PORT=5000

# Frontend
VITE_API_URL=https://your-backend.onrender.com/api
```

### 2. Security Headers
Add to backend `server.js`:
```javascript
import helmet from 'helmet';

app.use(helmet());
app.use(helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"],
    styleSrc: ["'self'", "'unsafe-inline'"],
  }
}));
```

### 3. Rate Limiting
```bash
npm install express-rate-limit
```

```javascript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

### 4. HTTPS Only
```javascript
// Redirect HTTP to HTTPS
app.use((req, res, next) => {
  if (req.header('x-forwarded-proto') !== 'https' && process.env.NODE_ENV === 'production') {
    res.redirect(`https://${req.header('host')}${req.url}`);
  } else {
    next();
  }
});
```

---

## 📊 Monitoring & Logging

### 1. Error Tracking (Sentry)
```bash
npm install @sentry/node
```

```javascript
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});

app.use(Sentry.Handlers.errorHandler());
```

### 2. Application Monitoring
- **Backend**: Use Render/Railway built-in logs
- **Frontend**: Use Vercel Analytics
- **Database**: MongoDB Atlas monitoring

### 3. Uptime Monitoring
- [UptimeRobot](https://uptimerobot.com) - Free tier
- [Pingdom](https://www.pingdom.com)
- [StatusCake](https://www.statuscake.com)

---

## 🔄 CI/CD Pipeline

### GitHub Actions (`.github/workflows/deploy.yml`)
```yaml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Render
        run: |
          curl -X POST ${{ secrets.RENDER_DEPLOY_HOOK }}

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Vercel
        run: |
          npm install -g vercel
          vercel --prod --token=${{ secrets.VERCEL_TOKEN }}
```

---

## 🧪 Post-Deployment Testing

### 1. API Health Check
```bash
curl https://gramconnect-backend.onrender.com
# Expected: "GramConnect API running"
```

### 2. Authentication Test
```bash
curl -X POST https://gramconnect-backend.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phone":"9000000001","password":"Admin@123"}'
```

### 3. Frontend Test
1. Visit your frontend URL
2. Test login with demo credentials
3. Navigate through all pages
4. Test CRUD operations
5. Check browser console for errors

### 4. Performance Test
- Use [Google PageSpeed Insights](https://pagespeed.web.dev/)
- Use [GTmetrix](https://gtmetrix.com/)
- Target: > 90 performance score

---

## 📈 Scaling Considerations

### Database
- **Free Tier**: 512MB storage, shared cluster
- **Upgrade**: M10 cluster ($57/month) for production
- **Optimization**: Add indexes on frequently queried fields

### Backend
- **Free Tier**: Sleeps after 15 min inactivity
- **Upgrade**: Paid plan for 24/7 uptime
- **Horizontal Scaling**: Add more instances

### Frontend
- **CDN**: Vercel/Netlify use global CDN
- **Caching**: Configure browser caching
- **Image Optimization**: Use WebP format

---

## 🔧 Troubleshooting

### Issue: Backend sleeps on free tier
**Solution**: Upgrade to paid tier or use cron job to ping every 10 minutes

### Issue: CORS errors in production
**Solution**: 
1. Check CORS_ORIGIN in backend .env
2. Ensure it matches frontend domain exactly
3. Include protocol (https://)

### Issue: MongoDB connection timeout
**Solution**:
1. Check IP whitelist in Atlas
2. Verify connection string
3. Check network restrictions

### Issue: Build fails on Vercel
**Solution**:
1. Check build logs
2. Ensure all dependencies in package.json
3. Verify environment variables

---

## 💰 Cost Estimation

### Free Tier (Recommended for MVP)
- **MongoDB Atlas**: Free (512MB)
- **Render Backend**: Free (sleeps after 15min)
- **Vercel Frontend**: Free (100GB bandwidth)
- **Total**: $0/month

### Production Tier
- **MongoDB Atlas M10**: $57/month
- **Render Standard**: $7/month
- **Vercel Pro**: $20/month
- **Total**: ~$84/month

### Enterprise Tier
- **MongoDB Atlas M30**: $200/month
- **Render Pro**: $25/month
- **Vercel Enterprise**: Custom
- **Total**: $250+/month

---

## 📝 Deployment Checklist

- [ ] MongoDB Atlas cluster created
- [ ] Database migrated and tested
- [ ] Backend deployed to Render/Railway/Heroku
- [ ] Environment variables configured
- [ ] Backend health check passing
- [ ] Frontend deployed to Vercel/Netlify
- [ ] Frontend connected to backend
- [ ] CORS configured correctly
- [ ] HTTPS enabled
- [ ] Security headers added
- [ ] Rate limiting implemented
- [ ] Error tracking setup (Sentry)
- [ ] Monitoring configured
- [ ] Performance optimized
- [ ] SEO meta tags added
- [ ] Custom domain configured (optional)
- [ ] SSL certificate verified
- [ ] Backup strategy implemented
- [ ] Documentation updated
- [ ] Team notified

---

## 🎉 Go Live!

Once all checks pass:
1. Update DNS records (if using custom domain)
2. Announce to users
3. Monitor logs for first 24 hours
4. Collect user feedback
5. Iterate and improve

---

**Deployment Time**: 1-2 hours  
**Difficulty**: Intermediate  
**Cost**: Free tier available  
**Support**: Community forums
