# 🌐 MongoDB Atlas Setup Guide for GramConnect

This guide will help you set up MongoDB Atlas (cloud database) for GramConnect.

---

## 📋 Prerequisites

- MongoDB Atlas account (free tier available)
- Internet connection
- Your backend `.env` file

---

## 🚀 Step-by-Step Setup

### **Step 1: Create MongoDB Atlas Account**

1. Go to: https://www.mongodb.com/cloud/atlas/register
2. Sign up with email or Google
3. Verify your email
4. Log in to MongoDB Atlas

---

### **Step 2: Create a New Cluster**

1. Click **"Build a Database"** or **"Create"**
2. Choose **"Shared"** (FREE tier)
3. Select your cloud provider:
   - **AWS** (recommended)
   - Google Cloud
   - Azure
4. Choose region closest to you:
   - For India: **Mumbai (ap-south-1)**
   - For US: **N. Virginia (us-east-1)**
5. Cluster Name: `GramConnect` (or keep default)
6. Click **"Create Cluster"**
7. Wait 3-5 minutes for cluster to be created

---

### **Step 3: Create Database User**

1. Click **"Database Access"** in left sidebar
2. Click **"+ ADD NEW DATABASE USER"**
3. Choose **"Password"** authentication
4. Set username: `gramconnect_user` (or your choice)
5. Click **"Autogenerate Secure Password"** 
   - **IMPORTANT**: Copy and save this password!
6. Database User Privileges: **"Read and write to any database"**
7. Click **"Add User"**

**Save these credentials:**
```
Username: gramconnect_user
Password: [your-generated-password]
```

---

### **Step 4: Configure Network Access**

1. Click **"Network Access"** in left sidebar
2. Click **"+ ADD IP ADDRESS"**
3. For development, choose one:
   
   **Option A: Allow from Anywhere (Easy for development)**
   - Click **"ALLOW ACCESS FROM ANYWHERE"**
   - IP Address: `0.0.0.0/0`
   - Click **"Confirm"**
   
   **Option B: Add Your Current IP (More secure)**
   - Click **"ADD CURRENT IP ADDRESS"**
   - Click **"Confirm"**

4. Wait for status to change to **"Active"**

---

### **Step 5: Get Connection String**

1. Click **"Database"** in left sidebar
2. Find your cluster
3. Click **"Connect"** button
4. Choose **"Connect your application"**
5. Driver: **Node.js**
6. Version: **5.5 or later**
7. Copy the connection string:

```
mongodb+srv://gramconnect_user:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

**IMPORTANT**: Replace `<password>` with your actual password!

---

### **Step 6: Configure Backend .env File**

1. Open: `c:\Users\USER\OneDrive\Desktop\PROJS\GramConnect\backend\.env`

2. If `.env` doesn't exist, create it from `.env.example`:
   ```powershell
   cd c:\Users\USER\OneDrive\Desktop\PROJS\GramConnect\backend
   copy .env.example .env
   ```

3. Update the `MONGO_URI` in `.env`:

```env
PORT=5000

# MongoDB Atlas Connection
MONGO_URI=mongodb+srv://gramconnect_user:YOUR_PASSWORD_HERE@cluster0.xxxxx.mongodb.net/gramconnect?retryWrites=true&w=majority

JWT_SECRET=gramconnect_super_secret_jwt_key_2024_minimum_32_chars
CORS_ORIGIN=http://localhost:5173

# Email Configuration (Optional)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

**Replace:**
- `YOUR_PASSWORD_HERE` → Your actual password
- `cluster0.xxxxx.mongodb.net` → Your actual cluster URL

**Example:**
```env
MONGO_URI=mongodb+srv://gramconnect_user:MyP@ssw0rd123@cluster0.abc123.mongodb.net/gramconnect?retryWrites=true&w=majority
```

---

### **Step 7: Test Connection**

1. Open terminal in backend folder:
   ```powershell
   cd c:\Users\USER\OneDrive\Desktop\PROJS\GramConnect\backend
   ```

2. Install dependencies (if not done):
   ```powershell
   npm install
   ```

3. Start the server:
   ```powershell
   npm run dev
   ```

4. **Expected Output:**
   ```
   [nodemon] starting `node src/server.js`
   MongoDB connected
   Server running on port 5000
   ```

✅ **Success!** Your backend is connected to MongoDB Atlas!

---

### **Step 8: Seed Demo Data**

```powershell
# Seed users
npm run seed:users

# Seed jobs
npm run seed:jobs
```

**Expected Output:**
```
✅ 4 users seeded successfully
✅ 10 jobs seeded successfully
```

---

## 🔍 Verify Data in MongoDB Atlas

1. Go to MongoDB Atlas dashboard
2. Click **"Database"** → **"Browse Collections"**
3. Select database: **gramconnect**
4. You should see collections:
   - `users` (4 documents)
   - `jobs` (10 documents)
   - `complaints`
   - `buildingpermits`
   - `wastepickups`
   - `wastebins`
   - `applications`

---

## 🎯 Complete .env Example

```env
PORT=5000

# MongoDB Atlas Connection
MONGO_URI=mongodb+srv://gramconnect_user:MySecurePass123@cluster0.abc123.mongodb.net/gramconnect?retryWrites=true&w=majority

# JWT Secret (minimum 32 characters)
JWT_SECRET=gramconnect_jwt_secret_key_2024_production_ready_minimum_32_characters

# CORS
CORS_ORIGIN=http://localhost:5173

# Email Configuration (Optional - for notifications)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-16-char-app-password

# Rate Limiting (Optional)
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

---

## 🚀 Running the Application

### Terminal 1 (Backend):
```powershell
cd c:\Users\USER\OneDrive\Desktop\PROJS\GramConnect\backend
npm run dev
```

### Terminal 2 (Frontend):
```powershell
cd c:\Users\USER\OneDrive\Desktop\PROJS\GramConnect\frontend
npm run dev
```

### Browser:
- Open: http://localhost:5173
- Login: 9000000003 / Citizen@123

---

## 🐛 Troubleshooting

### Issue: "MongoServerError: bad auth"

**Cause**: Wrong username or password

**Solution:**
1. Check username and password in `.env`
2. Ensure password doesn't have special characters that need encoding
3. If password has special characters, URL encode them:
   - `@` → `%40`
   - `#` → `%23`
   - `$` → `%24`
   - `%` → `%25`

**Example:**
```env
# Password: MyP@ss#123
MONGO_URI=mongodb+srv://user:MyP%40ss%23123@cluster0...
```

---

### Issue: "MongoServerError: IP not whitelisted"

**Cause**: Your IP is not allowed

**Solution:**
1. Go to MongoDB Atlas → Network Access
2. Add your current IP or allow 0.0.0.0/0
3. Wait for status to become "Active"

---

### Issue: "MongooseServerSelectionError: connect ETIMEDOUT"

**Cause**: Network/firewall blocking connection

**Solution:**
1. Check your internet connection
2. Disable VPN temporarily
3. Check firewall settings
4. Try different network

---

### Issue: Connection string format error

**Correct Format:**
```
mongodb+srv://username:password@cluster-url/database?options
```

**Check:**
- ✅ Starts with `mongodb+srv://`
- ✅ Has username and password
- ✅ Has cluster URL
- ✅ Has database name (`gramconnect`)
- ✅ Has `?retryWrites=true&w=majority`

---

## 🔒 Security Best Practices

### 1. Strong Password
```
✅ Use autogenerated password
✅ Minimum 16 characters
✅ Mix of letters, numbers, symbols
❌ Don't use simple passwords
```

### 2. Network Access
```
✅ Development: Allow 0.0.0.0/0
✅ Production: Whitelist specific IPs
❌ Don't expose to public without need
```

### 3. Environment Variables
```
✅ Keep .env file secret
✅ Never commit .env to Git
✅ Use different credentials for production
❌ Don't share .env file
```

### 4. Database User
```
✅ Create separate user for app
✅ Use "Read and write" permissions only
❌ Don't use admin user
```

---

## 📊 MongoDB Atlas Features

### Free Tier (M0) Includes:
- ✅ 512 MB storage
- ✅ Shared RAM
- ✅ Shared vCPU
- ✅ Perfect for development
- ✅ No credit card required

### Monitoring:
1. Click **"Metrics"** tab
2. View:
   - Connections
   - Network usage
   - Operations
   - Query performance

### Backup:
- Automatic backups (paid tiers)
- Manual export available

---

## 🎯 Production Deployment

### For Production:

1. **Create Production Cluster**
   - Use M10 or higher tier
   - Enable backups
   - Set up monitoring

2. **Update .env for Production**
   ```env
   MONGO_URI=mongodb+srv://prod_user:prod_pass@prod-cluster...
   ```

3. **Network Access**
   - Whitelist only your server IPs
   - Remove 0.0.0.0/0

4. **Database User**
   - Create production-specific user
   - Use strong password
   - Limit permissions

---

## ✅ Checklist

- [ ] MongoDB Atlas account created
- [ ] Cluster created and active
- [ ] Database user created
- [ ] Password saved securely
- [ ] Network access configured
- [ ] Connection string copied
- [ ] .env file updated
- [ ] Backend connects successfully
- [ ] Demo data seeded
- [ ] Data visible in Atlas

---

## 📞 Support

### MongoDB Atlas Support:
- Docs: https://docs.atlas.mongodb.com/
- Support: https://support.mongodb.com/

### GramConnect Issues:
- Check backend console for errors
- Verify .env configuration
- Test connection string

---

## 🎉 You're All Set!

**MongoDB Atlas**: ✅ Configured  
**Backend**: ✅ Connected  
**Data**: ✅ Seeded  
**Ready**: ✅ To use  

**Your GramConnect is now using MongoDB Atlas cloud database!** 🚀

---

## 💡 Quick Reference

### Connection String Format:
```
mongodb+srv://USERNAME:PASSWORD@CLUSTER-URL/DATABASE?OPTIONS
```

### Example:
```
mongodb+srv://gramconnect_user:MyPass123@cluster0.abc123.mongodb.net/gramconnect?retryWrites=true&w=majority
```

### Components:
- **Protocol**: `mongodb+srv://`
- **Username**: `gramconnect_user`
- **Password**: `MyPass123`
- **Cluster**: `cluster0.abc123.mongodb.net`
- **Database**: `gramconnect`
- **Options**: `?retryWrites=true&w=majority`

---

**Happy coding with MongoDB Atlas!** ☁️
