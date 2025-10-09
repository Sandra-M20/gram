# GramConnect - User Management Guide

## Current Users in Database

### Seeded Users (Default)
1. **Admin User**
   - Phone: `9000000001`
   - Password: `Admin@123`
   - Role: admin

2. **Officer Kumar**
   - Phone: `9000000002`
   - Password: `Officer@123`
   - Role: officer

3. **Citizen Maya**
   - Phone: `9000000003`
   - Password: `Citizen@123`
   - Role: citizen

4. **Employer Nair**
   - Phone: `9000000004`
   - Password: `Employer@123`
   - Role: employer

### Test Users (Created during testing)
5. **Arjun Kumar**
   - Phone: `9988776655`
   - Role: citizen

6. **Rajesh Kumar**
   - Phone: `9876543210`
   - Email: `rajesh@example.com`
   - Role: citizen

---

## How to Register New Citizens

### Method 1: Using API (Postman/Thunder Client)
```
POST http://localhost:5000/api/auth/register

Body (JSON):
{
  "name": "New Citizen Name",
  "phone": "9123456789",
  "password": "password123",
  "email": "optional@email.com",
  "role": "citizen"
}
```

### Method 2: Using Test Script
```bash
node test-citizen-registration.js
```

---

## Troubleshooting "Phone/Email Already Registered"

### Step 1: Check if user exists
```bash
node check-users.js
```

This will show ALL users in the database.

### Step 2: Delete conflicting user
```bash
node delete-user.js
```

Choose option 1 and enter the phone number causing the conflict.

### Step 3: Try registering again
Use a phone number that's NOT in the list above.

---

## Admin Panel Not Showing Users?

### Test if backend API works:
```bash
node test-admin-panel.js
```

If this shows all users but your frontend doesn't, the issue is in the **frontend code**, not backend.

### Admin Panel API Endpoint:
```
GET http://localhost:5000/api/admin/users
Headers: Authorization: Bearer <admin_token>
```

---

## Available Management Scripts

### 1. Check All Users
```bash
node check-users.js
```
Shows all users with their details and statistics.

### 2. Delete User
```bash
node delete-user.js
```
Interactive menu to delete users by phone/email or clear all test users.

### 3. Test Registration
```bash
node test-citizen-registration.js
```
Automated test for citizen registration flow.

### 4. Test Admin Panel
```bash
node test-admin-panel.js
```
Tests admin login and user listing API.

---

## Common Issues & Solutions

### Issue 1: "Phone already registered"
**Solution:** The phone number is already in use. Either:
- Use a different phone number
- Delete the existing user with `node delete-user.js`
- Check which users exist with `node check-users.js`

### Issue 2: "Admin panel not showing users"
**Possible causes:**
1. **Frontend not fetching correctly** - Check browser console for errors
2. **Token not being sent** - Verify Authorization header
3. **CORS issue** - Check if CORS_ORIGIN includes frontend URL
4. **Not logged in as admin** - Only admin role can access `/api/admin/users`

**Test backend:**
```bash
node test-admin-panel.js
```

If this works, the backend is fine. Fix the frontend.

### Issue 3: "Cannot login"
**Check:**
- Using correct phone number
- Using correct password (case-sensitive)
- User exists in database (`node check-users.js`)

**Default credentials:**
- Admin: `9000000001` / `Admin@123`
- Officer: `9000000002` / `Officer@123`
- Citizen: `9000000003` / `Citizen@123`

### Issue 4: "User exists in DB but not in admin panel"
This means the backend API is working but frontend has an issue.

**Check frontend:**
1. Is it calling the correct endpoint? (`/api/admin/users`)
2. Is the token being sent in headers?
3. Are there any console errors?
4. Is the response being parsed correctly?

---

## Database Cleanup

### Clear ALL test users (keep only seeded users)
```bash
node delete-user.js
```
Choose option 4.

### Reseed default users
```bash
npm run seed:users
```

---

## Registration Requirements

### Required Fields:
- ✅ Name (string, required)
- ✅ Phone (10 digits, unique, required)
- ✅ Password (min 6 characters, required)

### Optional Fields:
- Email (unique if provided)
- Role (defaults to 'citizen')
- Ward (for location-based features)
- Address (for service delivery)

---

## API Endpoints Summary

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (requires token)

### Admin
- `GET /api/admin/users` - List all users (admin only)
- `GET /api/admin/summary` - Dashboard stats (admin only)

---

## Quick Fix for Your Current Issue

Since you're getting "phone already registered" error:

1. **Check which phone you're trying to use:**
   ```bash
   node check-users.js
   ```

2. **If you see the phone in the list, delete it:**
   ```bash
   node delete-user.js
   ```
   Choose option 1, enter the phone number.

3. **Try registering again with:**
   - A completely new phone number (not in the list)
   - Or use the deleted phone number

4. **If admin panel still doesn't show users:**
   - Run `node test-admin-panel.js` to verify backend works
   - If it works, check your frontend code
   - Look for console errors in browser DevTools

---

## Need More Help?

1. Share the exact error message you're seeing
2. Share which phone number you're trying to register
3. Run `node check-users.js` and share the output
4. Check browser console for frontend errors

