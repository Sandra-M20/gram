# 🔧 MongoDB Atlas Authentication Fix

## Problem: Invalid Credentials Error

Your current connection string:
```
mongodb+srv://Sandra:cncphdcrvxR9zHJi@cluster0.0ecjibv.mongodb.net/gramconnect
```

---

## ✅ Solution Steps

### Step 1: Check Password Special Characters

Your password `cncphdcrvxR9zHJi` looks fine (no special characters that need encoding).

If your password has special characters like `@`, `#`, `$`, `%`, etc., you need to URL-encode them:
- `@` → `%40`
- `#` → `%23`
- `$` → `%24`
- `%` → `%25`
- `/` → `%2F`

### Step 2: Verify Database User in Atlas

1. **Go to MongoDB Atlas:** https://cloud.mongodb.com/
2. **Login** with your account
3. **Select your project**
4. Click **"Database Access"** (left sidebar)
5. **Check if user "Sandra" exists**

**If user doesn't exist or you forgot password:**

#### Create New Database User:
1. Click **"Add New Database User"**
2. **Authentication Method:** Password
3. **Username:** `Sandra` (or any name you prefer)
4. **Password:** Click "Autogenerate Secure Password" OR create your own
   - **IMPORTANT:** Copy the password immediately!
5. **Database User Privileges:** Select **"Read and write to any database"**
6. Click **"Add User"**

### Step 3: Whitelist Your IP Address

1. In MongoDB Atlas, click **"Network Access"** (left sidebar)
2. Click **"Add IP Address"**
3. **Option A - Allow from anywhere (for development):**
   - Click **"Allow Access from Anywhere"**
   - IP: `0.0.0.0/0`
   - Click **"Confirm"**
   
4. **Option B - Add your current IP only:**
   - Click **"Add Current IP Address"**
   - Click **"Confirm"**

**⚠️ Note:** Changes to Network Access can take 1-2 minutes to apply.

### Step 4: Get Correct Connection String

1. In MongoDB Atlas, click **"Database"** (left sidebar)
2. Click **"Connect"** button on your cluster
3. Select **"Connect your application"**
4. **Driver:** Node.js
5. **Version:** 5.5 or later
6. **Copy the connection string**

It should look like:
```
mongodb+srv://<username>:<password>@cluster0.0ecjibv.mongodb.net/?retryWrites=true&w=majority
```

### Step 5: Update Your .env File

Replace the connection string in your `.env` file:

**Format:**
```env
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@cluster0.0ecjibv.mongodb.net/gramconnect?retryWrites=true&w=majority
```

**Example with new credentials:**
```env
MONGO_URI=mongodb+srv://Sandra:YourNewPassword123@cluster0.0ecjibv.mongodb.net/gramconnect?retryWrites=true&w=majority
```

**⚠️ Important:**
- Replace `USERNAME` with your database username
- Replace `PASSWORD` with your actual password (URL-encoded if needed)
- Keep `/gramconnect` at the end (this is your database name)
- Keep `?retryWrites=true&w=majority` parameters

---

## 🧪 Test Connection

After updating your `.env` file:

```cmd
cd c:\Users\USER\OneDrive\Desktop\PROJS\GramConnect\backend
npm run dev
```

**Expected output:**
```
MongoDB connected
Server running on port 5000
```

**If you still see errors:**
- Check the exact error message
- Wait 2 minutes after changing Network Access
- Verify username/password are correct
- Make sure there are no extra spaces in .env file

---

## 🔍 Common Issues & Solutions

### Issue 1: "Authentication failed"
**Cause:** Wrong username or password

**Solution:**
1. Reset password in Atlas (Database Access → Edit User → Edit Password)
2. Update `.env` with new password
3. Restart backend server

### Issue 2: "Connection timeout"
**Cause:** IP address not whitelisted

**Solution:**
1. Add `0.0.0.0/0` to Network Access (allows all IPs)
2. Wait 2 minutes
3. Try again

### Issue 3: "User not found"
**Cause:** Database user doesn't exist

**Solution:**
1. Create new database user in Atlas
2. Update `.env` with new credentials

### Issue 4: "Bad auth: Authentication failed"
**Cause:** Special characters in password not encoded

**Solution:**
1. Use a simpler password (letters and numbers only)
2. OR URL-encode special characters

---

## 🎯 Quick Fix - Create Fresh Credentials

If nothing works, start fresh:

### 1. Create New Database User
```
Username: gramconnect_user
Password: GramConnect2024
Privileges: Read and write to any database
```

### 2. Update .env
```env
MONGO_URI=mongodb+srv://gramconnect_user:GramConnect2024@cluster0.0ecjibv.mongodb.net/gramconnect?retryWrites=true&w=majority
```

### 3. Whitelist All IPs
```
Network Access → Add IP → 0.0.0.0/0
```

### 4. Test
```cmd
cd backend
npm run dev
```

---

## 📋 Checklist

Before testing, verify:

- [ ] Database user exists in Atlas (Database Access)
- [ ] Password is correct (no typos)
- [ ] Special characters are URL-encoded (if any)
- [ ] IP address is whitelisted (Network Access)
- [ ] Waited 2 minutes after Network Access changes
- [ ] No extra spaces in .env file
- [ ] Connection string has `/gramconnect` database name
- [ ] Cluster URL is correct: `cluster0.0ecjibv.mongodb.net`

---

## 🆘 Still Not Working?

### Option 1: Use Connection String from Atlas

1. Go to Atlas → Database → Connect
2. Copy the EXACT connection string
3. Replace `<password>` with your actual password
4. Add `/gramconnect` before the `?` parameters
5. Paste into .env

### Option 2: Check Atlas Logs

1. Go to Atlas → Database
2. Click on your cluster name
3. Go to "Metrics" tab
4. Check for connection attempts and errors

### Option 3: Test with MongoDB Compass

1. Download MongoDB Compass: https://www.mongodb.com/try/download/compass
2. Use the same connection string
3. If Compass connects, the issue is in your code
4. If Compass fails, the issue is with Atlas credentials

---

## 📞 Need Help?

Share the error message you're seeing:
- Copy the full error from your terminal
- Check if it says "authentication failed" or "timeout" or something else
- This will help identify the exact issue

---

**Most Common Solution:** 
1. Go to Atlas → Network Access
2. Add IP: `0.0.0.0/0` (Allow from anywhere)
3. Wait 2 minutes
4. Restart your backend server
