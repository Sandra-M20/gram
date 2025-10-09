# Debug: Complaints Not Showing

## The Issue
Based on your screenshot, the WebSocket error is a red herring. The real issue is likely:
1. Backend server not running
2. Authentication token missing/expired
3. API request failing silently

## Step-by-Step Debugging

### Step 1: Check Backend Server

**Open terminal and run:**
```powershell
cd c:\Users\USER\OneDrive\Desktop\PROJS\GramConnect\backend
npm start
```

**Expected output:**
```
✅ Created directory: ...
🗄️  MongoDB Connected: ...
🚀 Server running on port 5000
```

**If you see errors:**
- MongoDB connection failed → Start MongoDB
- Port 5000 in use → Kill the process or change port

### Step 2: Check Frontend Server

**Open NEW terminal and run:**
```powershell
cd c:\Users\USER\OneDrive\Desktop\PROJS\GramConnect\frontend
npm run dev
```

**Expected output:**
```
VITE v5.x.x ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

**Note:** The WebSocket warning is normal and won't affect functionality.

### Step 3: Check Browser Console

**Open DevTools (F12) → Console Tab**

Look for these logs when you load the Complaints page:

**✅ Good:**
```
GET http://localhost:5173/api/complaints 200 OK
```

**❌ Bad:**
```
GET http://localhost:5173/api/complaints 401 Unauthorized
GET http://localhost:5173/api/complaints 500 Internal Server Error
GET http://localhost:5173/api/complaints Failed to fetch
```

### Step 4: Check Network Tab

**DevTools (F12) → Network Tab**

1. Reload the page
2. Look for `complaints` request
3. Click on it
4. Check:
   - **Status:** Should be 200
   - **Response:** Should show JSON with complaints array
   - **Headers:** Check if Authorization token is present

### Step 5: Check Authentication

**In Console tab, run:**
```javascript
localStorage.getItem('token')
```

**Expected:** A long JWT token string  
**If null:** You're not logged in! Log in again.

### Step 6: Manual API Test

**In Console tab, run:**
```javascript
fetch('/api/complaints', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  }
})
.then(r => r.json())
.then(data => console.log('API Response:', data))
.catch(err => console.error('API Error:', err))
```

**Expected output:**
```javascript
API Response: {
  success: true,
  count: X,
  data: [array of complaints]
}
```

**If you see errors:**
- `401 Unauthorized` → Token expired, log in again
- `500 Internal Server Error` → Check backend console
- `Failed to fetch` → Backend not running

## Common Issues & Solutions

### Issue 1: "401 Unauthorized"
**Cause:** Not logged in or token expired

**Solution:**
1. Log out
2. Log in again as citizen
3. Try submitting complaint

### Issue 2: "500 Internal Server Error"
**Cause:** Backend error (check backend console)

**Possible causes:**
- MongoDB not connected
- Missing environment variables
- Code error in backend

**Solution:**
Check backend terminal for error details

### Issue 3: Empty Array Returned
**Cause:** User has no complaints OR wrong user ID

**Debug:**
```javascript
// In browser console
fetch('/api/complaints', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  }
})
.then(r => r.json())
.then(data => {
  console.log('Total complaints:', data.total);
  console.log('Complaints data:', data.data);
})
```

**If total is 0:**
- User genuinely has no complaints
- Submit a new one to test

### Issue 4: Backend Not Running
**Symptoms:**
- `Failed to fetch` errors
- `ERR_CONNECTION_REFUSED`
- API calls timeout

**Solution:**
```powershell
cd backend
npm start
```

### Issue 5: Wrong Port
**Check if backend is on port 5000:**
```powershell
netstat -ano | findstr :5000
```

**If nothing shows:** Backend isn't running

**If shows process:** Backend is running

## Quick Test Script

**Paste this in browser console:**
```javascript
// Test complete flow
async function testComplaintFlow() {
  console.log('=== Testing Complaint Flow ===');
  
  // 1. Check token
  const token = localStorage.getItem('token');
  console.log('1. Token exists:', !!token);
  
  if (!token) {
    console.error('❌ No token found! Please log in.');
    return;
  }
  
  // 2. Test API connection
  try {
    const response = await fetch('/api/complaints', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('2. API Status:', response.status);
    
    if (response.status === 401) {
      console.error('❌ Unauthorized! Token expired. Please log in again.');
      return;
    }
    
    if (!response.ok) {
      console.error('❌ API Error:', response.statusText);
      return;
    }
    
    const data = await response.json();
    console.log('3. API Response:', data);
    console.log('4. Total complaints:', data.total);
    console.log('5. Complaints array length:', data.data?.length || 0);
    
    if (data.data && data.data.length > 0) {
      console.log('✅ Complaints found!');
      console.log('First complaint:', data.data[0]);
    } else {
      console.log('⚠️ No complaints found. Submit one to test.');
    }
    
  } catch (error) {
    console.error('❌ Fetch failed:', error.message);
    console.error('Is backend running on port 5000?');
  }
}

testComplaintFlow();
```

## Expected Console Output (Success)

```
=== Testing Complaint Flow ===
1. Token exists: true
2. API Status: 200
3. API Response: {success: true, count: 2, total: 2, data: Array(2)}
4. Total complaints: 2
5. Complaints array length: 2
✅ Complaints found!
First complaint: {_id: '...', title: 'Test', status: 'Pending', ...}
```

## Expected Console Output (Failure)

### Not Logged In:
```
=== Testing Complaint Flow ===
1. Token exists: false
❌ No token found! Please log in.
```

### Backend Not Running:
```
=== Testing Complaint Flow ===
1. Token exists: true
❌ Fetch failed: Failed to fetch
Is backend running on port 5000?
```

### Token Expired:
```
=== Testing Complaint Flow ===
1. Token exists: true
2. API Status: 401
❌ Unauthorized! Token expired. Please log in again.
```

## Final Checklist

Before submitting a complaint, verify:

- [ ] Backend server is running (check terminal)
- [ ] Frontend server is running (check terminal)
- [ ] You're logged in as **citizen** (not admin/officer)
- [ ] Token exists in localStorage
- [ ] No 401/500 errors in console
- [ ] Network tab shows successful API calls

## Still Not Working?

**Run this complete diagnostic:**

```javascript
// Complete diagnostic
console.log('=== COMPLETE DIAGNOSTIC ===');
console.log('1. Current URL:', window.location.href);
console.log('2. Token:', localStorage.getItem('token')?.substring(0, 20) + '...');
console.log('3. User:', localStorage.getItem('user'));

// Test backend
fetch('http://localhost:5000/api/complaints', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  }
})
.then(r => {
  console.log('4. Direct backend status:', r.status);
  return r.json();
})
.then(data => console.log('5. Direct backend data:', data))
.catch(err => console.error('6. Direct backend error:', err));

// Test through proxy
fetch('/api/complaints', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  }
})
.then(r => {
  console.log('7. Proxy status:', r.status);
  return r.json();
})
.then(data => console.log('8. Proxy data:', data))
.catch(err => console.error('9. Proxy error:', err));
```

**Send me the output from this diagnostic!**
