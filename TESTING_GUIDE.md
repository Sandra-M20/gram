# GramConnect - Complete Testing Guide

## 🔐 Login Credentials

### Admin
- **Phone:** `9000000001`
- **Password:** `Admin@123`
- **Access:** Admin Dashboard, User Management, Analytics

### Officer
- **Phone:** `9000000002`
- **Password:** `Officer@123`
- **Access:** Officer Dashboard, Complaints, Permits, Waste Management

### Citizen
- **Phone:** `9000000003`
- **Password:** `Citizen@123`
- **Access:** Home, Jobs, Complaints, Building Permit, Waste, Weather, Certificates

### Employer
- **Phone:** `9000000004`
- **Password:** `Employer@123`
- **Access:** Employer Dashboard, Job Postings, Applications

---

## 📋 Testing Each Page

### 1. **CITIZEN PAGES**

#### A. Home Page (`/home`)
- **Login as:** Citizen (9000000003)
- **What to see:** 
  - 6 service cards (Job Portal, Complaints, Building Permit, etc.)
  - Emergency contacts
  - Office hours
- **Test:** Click on each service card to navigate

#### B. Job Portal (`/jobs`)
- **Login as:** Citizen
- **Test Inputs:**
  - Search: `"driver"`, `"helper"`, `"cook"`
  - Filter by Category: Select "Agriculture", "Construction", etc.
  - Filter by Ward: Select any ward number
- **Actions:**
  - Click "View Details" on any job
  - Click "Apply Now" button
  - Fill application form:
    - Name: `John Doe`
    - Phone: `9876543210`
    - Experience: `2 years`
    - Skills: `Driving, Communication`
  - Submit application

#### C. Complaint Form (`/complaints`)
- **Login as:** Citizen
- **Test Inputs:**
  ```
  Category: Roads
  Subject: Pothole on Main Street
  Description: Large pothole near bus stop causing accidents
  Location: Main Street, Ward 5
  Ward: 5
  Priority: High
  ```
- **Optional:** Upload image (any JPG/PNG)
- **Submit** and check success message

#### D. Building Permit (`/building-permit`)
- **Login as:** Citizen
- **Test Inputs:**
  ```
  Applicant Name: Rajesh Kumar
  Phone: 9876543210
  Email: rajesh@example.com
  Property Address: Plot 123, Main Road
  Ward: 3
  Survey Number: SY/123/2024
  Plot Area: 1500
  Building Type: Residential
  Proposed Area: 1200
  Number of Floors: 2
  Estimated Cost: 5000000
  Architect Name: Architect Sharma
  Architect License: ARC/2024/001
  ```
- **Upload:** Building plan (any PDF)
- **Submit**

#### E. Waste Management (`/waste`)
- **Login as:** Citizen
- **Features to test:**
  - View waste collection schedule
  - Request special pickup:
    ```
    Address: House 45, Park Street
    Ward: 4
    Waste Type: Bulk Waste
    Quantity: 50 kg
    Preferred Date: Select tomorrow's date
    ```
  - View bin locations on map
  - Submit request

#### F. Weather Alerts (`/weather`)
- **Login as:** Citizen
- **What to see:**
  - Current weather for Kerala
  - Temperature, humidity, wind speed
  - Weather alerts (if any)
  - 5-day forecast
- **Test:** Check if data loads correctly

#### G. Certificate Request (`/certificates`)
- **Login as:** Citizen
- **Test Inputs:**
  ```
  Certificate Type: Birth Certificate / Income Certificate / Residence Certificate
  Applicant Name: Maya Nair
  Phone: 9876543210
  Address: House 78, Temple Road, Ward 6
  Ward: 6
  Purpose: School Admission / Bank Loan / Government Scheme
  ```
- **Upload:** Required documents (any PDF/image)
- **Submit**

---

### 2. **EMPLOYER PAGES**

#### A. Employer Dashboard (`/employer`)
- **Login as:** Employer (9000000004)
- **What to see:**
  - Total Jobs Posted
  - Active Jobs
  - Total Applications
  - Recent job postings
- **Test:** Click "Manage All Jobs"

#### B. Employer Jobs (`/employer/jobs`)
- **Login as:** Employer
- **Create New Job:**
  ```
  Title: Delivery Driver
  Category: Transportation
  Description: Need experienced driver for local deliveries
  Requirements: Valid license, 2+ years experience
  Pay: 25000
  Location: Trivandrum
  Ward: 5
  Employment Type: Full-time
  Vacancies: 2
  Contact: 9876543210
  ```
- **Actions:**
  - Submit job posting
  - Edit existing job
  - Delete job
  - View applications

#### C. Employer Applications (`/employer/applications`)
- **Login as:** Employer
- **What to see:**
  - List of all applications received
  - Applicant details
  - Job applied for
  - Application status
- **Actions:**
  - Review application
  - Accept/Reject application
  - Contact applicant

---

### 3. **OFFICER PAGES**

#### A. Officer Dashboard (`/officer`)
- **Login as:** Officer (9000000002)
- **What to see:**
  - Pending complaints count
  - Pending permits count
  - Waste requests count
  - Recent activities
- **Test:** Navigate to different sections

#### B. Officer Complaints (`/officer/complaints`)
- **Login as:** Officer
- **What to see:**
  - All citizen complaints
  - Filter by: Status, Priority, Category, Ward
- **Test Actions:**
  - Click on a complaint
  - Change status: `Pending` → `In Progress` → `Resolved`
  - Add officer remarks: `"Issue inspected, work in progress"`
  - Assign to department
  - Update and save

#### C. Officer Permits (`/officer/permits`)
- **Login as:** Officer
- **What to see:**
  - All building permit applications
  - Filter by status, ward
- **Test Actions:**
  - Review permit application
  - Change status: `Pending` → `Under Review` → `Approved`/`Rejected`
  - Add remarks: `"All documents verified, approved"`
  - Download submitted documents
  - Update status

#### D. Officer Waste (`/officer/waste`)
- **Login as:** Officer
- **What to see:**
  - Waste collection requests
  - Schedule management
- **Test Actions:**
  - View pending requests
  - Assign collection date
  - Mark as completed
  - Update schedule

---

### 4. **ADMIN PAGES**

#### A. Admin Dashboard (`/admin`)
- **Login as:** Admin (9000000001)
- **What to see:**
  - Total Users count
  - Total Complaints
  - Total Jobs
  - System statistics
  - Recent activities
- **Test:** Navigate to Users and Analytics

#### B. Admin Users (`/admin/users`)
- **Login as:** Admin
- **What to see:**
  - List of all users (Citizens, Officers, Employers)
  - Filter by role
- **Test Actions:**
  - **Create New User:**
    ```
    Name: Test User
    Phone: 9999999999
    Password: Test@123
    Role: Citizen / Officer / Employer
    ```
  - **Edit User:**
    - Click edit button
    - Change name or role
    - Save changes
  - **Delete User:**
    - Click delete button
    - Confirm deletion
  - **Search User:**
    - Search by name or phone

#### C. Admin Analytics (`/admin/analytics`)
- **Login as:** Admin
- **What to see:**
  - Charts and graphs:
    - User registration trends
    - Complaints by category
    - Job postings over time
    - Permit approval rates
  - Statistics dashboard
  - Export reports
- **Test:** Check if charts load correctly

---

## 🧪 Testing Workflow

### Complete Test Scenario:

1. **As Citizen:**
   - Login → Browse jobs → Apply for a job
   - File a complaint about road issue
   - Request building permit
   - Schedule waste pickup
   - Request certificate

2. **As Employer:**
   - Login → Post a new job
   - View applications received
   - Accept/reject applications

3. **As Officer:**
   - Login → Review complaints
   - Update complaint status
   - Approve/reject building permits
   - Manage waste collection

4. **As Admin:**
   - Login → View all users
   - Create new officer account
   - Check analytics
   - Monitor system activity

---

## 🐛 Common Issues & Solutions

### Issue: "Invalid Credentials"
**Solution:** 
- Make sure backend is running (`npm run dev` in backend folder)
- Users are seeded (`node seed/seedUsers.js` in backend folder)
- Use exact phone numbers and passwords (case-sensitive)

### Issue: "Cannot connect to server"
**Solution:**
- Backend must be running on port 5000
- Frontend must be running on port 5173
- Check: `netstat -ano | findstr :5000`

### Issue: Blank page after login
**Solution:**
- Clear browser cache (F12 → Application → Clear site data)
- Check browser console for errors
- Restart frontend dev server

### Issue: Data not loading
**Solution:**
- Check if MongoDB is connected
- Check backend console for errors
- Verify API endpoints are working

---

## 📝 Quick Test Commands

### Start Backend:
```bash
cd backend
npm run dev
```

### Start Frontend:
```bash
cd frontend
npm run dev
```

### Seed Users:
```bash
cd backend
node seed/seedUsers.js
```

### Seed Jobs (Optional):
```bash
cd backend
node seed/seedJobs.js
```

### Test API:
```bash
curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d "{\"phone\":\"9000000003\",\"password\":\"Citizen@123\"}"
```

---

## ✅ Testing Checklist

- [ ] All 4 users can login successfully
- [ ] Citizen can access all citizen pages
- [ ] Employer can post jobs and view applications
- [ ] Officer can manage complaints and permits
- [ ] Admin can manage users and view analytics
- [ ] Forms submit successfully
- [ ] Data displays correctly
- [ ] Navigation works properly
- [ ] Logout works
- [ ] Responsive on mobile

---

**Happy Testing! 🎉**
