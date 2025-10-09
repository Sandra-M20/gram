# Frontend Registration Debugging Guide

## Your Issue: "Phone already registered" error for Sandra Mohan (7034608321)

**Backend Status:** ✅ Working perfectly - Phone is NOT in database
**Frontend Status:** ❌ Showing false error

---

## Step-by-Step Solution

### **Step 1: Clear Browser Cache & Storage**

1. Open your registration page
2. Press **F12** to open DevTools
3. Go to **Application** tab (Chrome) or **Storage** tab (Firefox)
4. Click **Clear storage** or **Clear site data**
5. Refresh the page (**Ctrl + F5**)
6. Try registering again

### **Step 2: Check Network Request**

1. Open DevTools (**F12**)
2. Go to **Network** tab
3. Clear existing logs (🚫 icon)
4. Try to register Sandra Mohan again
5. Look for `/auth/register` request

**Check these details:**

#### Request URL:
Should be: `http://localhost:5000/api/auth/register`

#### Request Method:
Should be: `POST`

#### Request Payload:
Should look like:
```json
{
  "name": "Sandra Mohan",
  "phone": "7034608321",
  "password": "yourpassword",
  "role": "citizen"
}
```

#### Response:
- **If 200/201:** Registration successful
- **If 400:** Check the error message in response
- **If 500:** Server error
- **If no request appears:** Frontend is not calling the API!

### **Step 3: Check Console for Errors**

1. Go to **Console** tab in DevTools
2. Look for red error messages
3. Common errors:
   - `CORS error` - Backend CORS not configured
   - `Network error` - Backend not running
   - `Failed to fetch` - Wrong API URL

### **Step 4: Verify Backend is Running**

Open a new terminal and check:
```bash
netstat -ano | findstr :5000
```

Should show a process listening on port 5000.

If not running:
```bash
cd backend
npm run dev
```

### **Step 5: Test API Directly**

Open a new browser tab and go to:
```
http://localhost:5000/
```

Should show: "GramConnect API running with AI & Real-time features"

If this doesn't work, backend is not running!

---

## Common Issues & Fixes

### Issue 1: API URL is Wrong

**Check:** `frontend/src/utils/api.js` line 4
```javascript
baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
```

**Fix:** Create `.env` file in frontend folder:
```env
VITE_API_URL=http://localhost:5000/api
```

### Issue 2: CORS Error

**Symptom:** Console shows "CORS policy" error

**Fix:** Check `backend/.env`:
```env
CORS_ORIGIN=http://localhost:5173
```

Make sure it matches your frontend URL!

### Issue 3: Backend Not Running

**Symptom:** "Network Error" or "Failed to fetch"

**Fix:**
```bash
cd backend
npm run dev
```

### Issue 4: Old Data Cached

**Symptom:** Error persists even after fixes

**Fix:**
1. Clear browser cache (Ctrl + Shift + Delete)
2. Clear localStorage:
   - DevTools → Application → Local Storage → Clear All
3. Hard refresh (Ctrl + F5)

### Issue 5: Phone Number Format

**Check:** Is the phone number being sent correctly?

In DevTools Network tab, check if phone is:
- ✅ "7034608321" (string)
- ❌ 7034608321 (number - might cause issues)

---

## Manual Testing Steps

### Test 1: Direct API Call

Open browser console and run:
```javascript
fetch('http://localhost:5000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'Sandra Mohan',
    phone: '7034608321',
    password: 'Test@123',
    role: 'citizen'
  })
})
.then(r => r.json())
.then(data => console.log('Success:', data))
.catch(err => console.error('Error:', err));
```

**If this works:** Frontend code has an issue
**If this fails:** Backend has an issue

### Test 2: Check localStorage

In console, run:
```javascript
localStorage.clear();
console.log('Cleared!');
```

Then try registering again.

---

## Quick Fix Script

Add this to your Register.jsx for debugging:

```javascript
const handleSubmit = async (e) => {
  e.preventDefault();

  // ADD THIS DEBUG CODE
  console.log('=== REGISTRATION DEBUG ===');
  console.log('Form Data:', formData);
  console.log('API URL:', import.meta.env.VITE_API_URL || 'http://localhost:5000/api');
  console.log('========================');

  if (formData.password !== formData.confirmPassword) {
    toast.error('Passwords do not match');
    return;
  }

  // ... rest of your code
};
```

This will show you exactly what data is being sent!

---

## Still Not Working?

### Option 1: Register via Backend Script

```bash
cd backend
node register-sandra.js
```

Then login with:
- Phone: 7034608321
- Password: Sandra@123

### Option 2: Use Postman

1. Open Postman
2. Create new POST request
3. URL: `http://localhost:5000/api/auth/register`
4. Body → raw → JSON:
```json
{
  "name": "Sandra Mohan",
  "phone": "7034608321",
  "password": "Test@123",
  "role": "citizen"
}
```
5. Click Send

---

## What to Share for Help

If still not working, share:

1. **Screenshot of Network tab** showing the /auth/register request
2. **Screenshot of Console tab** showing any errors
3. **Response body** from the failed request
4. **Your frontend URL** (e.g., http://localhost:5173)
5. **Backend URL** (should be http://localhost:5000)

---

## Expected Behavior

### Successful Registration:
1. Form submits
2. Loading spinner appears
3. API call to `/api/auth/register`
4. Response with token and user data
5. Redirect to home page
6. Toast message: "Welcome, Sandra Mohan!"

### Current Behavior:
- Error toast: "Phone or email already registered"
- But backend confirms phone is available!

**This means:** Frontend is either:
- Not calling the API
- Calling wrong API
- Getting cached response
- Has client-side validation blocking it

---

**Follow these steps in order and let me know where it fails!**
