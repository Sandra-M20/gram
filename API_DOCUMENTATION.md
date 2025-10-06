# 📡 API Documentation - GramConnect

Base URL: `http://localhost:5000/api`

## 🔐 Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## 👤 Authentication Endpoints

### Register User
```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "phone": "9876543210",
  "password": "SecurePass123",
  "role": "citizen"
}
```

**Response:** `201 Created`
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "role": "citizen"
  }
}
```

**Errors:**
- `400` - Phone already registered
- `500` - Server error

---

### Login User
```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "phone": "9000000001",
  "password": "Admin@123"
}
```

**Response:** `200 OK`
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Admin User",
    "role": "admin"
  }
}
```

**Errors:**
- `400` - Invalid credentials
- `500` - Server error

---

### Get User Profile
```http
GET /api/auth/profile
```

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "Admin User",
  "phone": "9000000001",
  "role": "admin",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

**Errors:**
- `401` - No token / Invalid token

---

## 💼 Job Endpoints

### List All Jobs
```http
GET /api/jobs?q=office&category=Government&ward=Ward1
```

**Query Parameters:**
- `q` (optional) - Search query for title
- `category` (optional) - Filter by category
- `ward` (optional) - Filter by ward

**Response:** `200 OK`
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Panchayat Office Assistant",
    "description": "Assist in daily office operations...",
    "category": "Government",
    "company": "Kerala Panchayat",
    "pay": 18000,
    "skills": ["MS Office", "Malayalam Typing"],
    "ward": "Ward 1",
    "employer": "507f1f77bcf86cd799439012",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

---

### Create Job
```http
POST /api/jobs
```

**Headers:** `Authorization: Bearer <token>`

**Roles:** `employer`, `officer`, `admin`

**Request Body:**
```json
{
  "title": "IT Support Technician",
  "description": "Maintain computers and network...",
  "category": "Technology",
  "company": "Kerala Panchayat",
  "pay": 25000,
  "skills": ["Networking", "Windows", "Linux"],
  "ward": "Ward 3"
}
```

**Response:** `201 Created`
```json
{
  "_id": "507f1f77bcf86cd799439013",
  "title": "IT Support Technician",
  "employer": "507f1f77bcf86cd799439012",
  ...
}
```

**Errors:**
- `401` - Unauthorized
- `403` - Forbidden (wrong role)

---

### Get Job Details
```http
GET /api/jobs/:id
```

**Response:** `200 OK`
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "title": "Panchayat Office Assistant",
  ...
}
```

**Errors:**
- `404` - Job not found

---

### Update Job
```http
PUT /api/jobs/:id
```

**Headers:** `Authorization: Bearer <token>`

**Roles:** `employer`, `officer`, `admin`

**Request Body:** (partial update supported)
```json
{
  "pay": 20000,
  "description": "Updated description..."
}
```

**Response:** `200 OK`

---

### Delete Job
```http
DELETE /api/jobs/:id
```

**Headers:** `Authorization: Bearer <token>`

**Roles:** `employer`, `officer`, `admin`

**Response:** `200 OK`
```json
{
  "message": "Deleted"
}
```

---

### Apply for Job
```http
POST /api/jobs/:id/apply
```

**Headers:** `Authorization: Bearer <token>`

**Roles:** `citizen`

**Request Body:**
```json
{
  "coverLetter": "I am interested in this position...",
  "resumeUrl": "https://example.com/resume.pdf"
}
```

**Response:** `201 Created`
```json
{
  "_id": "507f1f77bcf86cd799439014",
  "job": "507f1f77bcf86cd799439011",
  "seeker": "507f1f77bcf86cd799439015",
  "status": "pending",
  "coverLetter": "I am interested...",
  "resumeUrl": "https://example.com/resume.pdf"
}
```

**Errors:**
- `400` - Already applied

---

### Get Job Applications
```http
GET /api/jobs/:id/applications
```

**Headers:** `Authorization: Bearer <token>`

**Roles:** `employer`, `officer`, `admin`

**Response:** `200 OK`
```json
[
  {
    "_id": "507f1f77bcf86cd799439014",
    "job": "507f1f77bcf86cd799439011",
    "seeker": {
      "_id": "507f1f77bcf86cd799439015",
      "name": "Citizen Maya",
      "phone": "9000000003"
    },
    "status": "pending",
    "coverLetter": "...",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

---

## 📝 Complaint Endpoints

### List Complaints
```http
GET /api/complaints
```

**Headers:** `Authorization: Bearer <token>`

**Access:**
- `citizen` - sees own complaints
- `officer` - sees assigned or open complaints
- `admin` - sees all complaints

**Response:** `200 OK`
```json
[
  {
    "_id": "507f1f77bcf86cd799439016",
    "title": "Pothole on Main Road",
    "description": "Large pothole causing issues...",
    "category": "road",
    "ward": "Ward 1",
    "status": "open",
    "citizen": {
      "_id": "507f1f77bcf86cd799439015",
      "name": "Citizen Maya",
      "phone": "9000000003"
    },
    "assignedTo": null,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

---

### Create Complaint
```http
POST /api/complaints
```

**Headers:** `Authorization: Bearer <token>`

**Roles:** `citizen`

**Request Body:**
```json
{
  "title": "Pothole on Main Road",
  "description": "Large pothole near market junction...",
  "category": "road",
  "ward": "Ward 1"
}
```

**Categories:** `road`, `waste`, `water`, `electricity`, `other`

**Response:** `201 Created`

---

### Assign Complaint
```http
PUT /api/complaints/:id/assign
```

**Headers:** `Authorization: Bearer <token>`

**Roles:** `officer`, `admin`

**Request Body:**
```json
{
  "assignedTo": "507f1f77bcf86cd799439017"
}
```

**Response:** `200 OK`

---

### Update Complaint Status
```http
PUT /api/complaints/:id/status
```

**Headers:** `Authorization: Bearer <token>`

**Roles:** `officer`, `admin`

**Request Body:**
```json
{
  "status": "resolved"
}
```

**Status Values:** `open`, `in_progress`, `resolved`, `rejected`

**Response:** `200 OK`

---

### Complaint Analytics
```http
GET /api/complaints/analytics/summary
```

**Headers:** `Authorization: Bearer <token>`

**Roles:** `officer`, `admin`

**Response:** `200 OK`
```json
{
  "total": 45,
  "open": 12,
  "resolved": 30
}
```

---

## 🏗️ Building Permit Endpoints

### List Permits
```http
GET /api/building-permits
```

**Headers:** `Authorization: Bearer <token>`

**Access:**
- `citizen` - sees own permits
- `officer`, `admin` - sees all permits

**Response:** `200 OK`
```json
[
  {
    "_id": "507f1f77bcf86cd799439018",
    "applicant": {
      "_id": "507f1f77bcf86cd799439015",
      "name": "Citizen Maya",
      "phone": "9000000003"
    },
    "address": "Plot 123, Main Street, Ward 1",
    "ward": "Ward 1",
    "planUrl": "https://example.com/plan.pdf",
    "status": "submitted",
    "notes": "",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

---

### Submit Permit
```http
POST /api/building-permits
```

**Headers:** `Authorization: Bearer <token>`

**Roles:** `citizen`

**Request Body:**
```json
{
  "address": "Plot 123, Main Street, Ward 1",
  "ward": "Ward 1",
  "planUrl": "https://example.com/plan.pdf",
  "notes": "Residential construction"
}
```

**Response:** `201 Created`

---

### Update Permit Status
```http
PUT /api/building-permits/:id/status
```

**Headers:** `Authorization: Bearer <token>`

**Roles:** `officer`, `admin`

**Request Body:**
```json
{
  "status": "approved",
  "notes": "All documents verified. Approved for construction."
}
```

**Status Values:** `submitted`, `under_review`, `approved`, `rejected`

**Response:** `200 OK`

---

## ♻️ Waste Management Endpoints

### Schedule Pickup
```http
POST /api/waste/pickups
```

**Headers:** `Authorization: Bearer <token>`

**Roles:** `citizen`

**Request Body:**
```json
{
  "address": "House 45, Street 2, Ward 1",
  "ward": "Ward 1",
  "date": "2024-01-15"
}
```

**Response:** `201 Created`

---

### List Pickups
```http
GET /api/waste/pickups
```

**Headers:** `Authorization: Bearer <token>`

**Access:**
- `citizen` - sees own pickups
- `officer`, `admin` - sees all pickups

**Response:** `200 OK`
```json
[
  {
    "_id": "507f1f77bcf86cd799439019",
    "citizen": {
      "_id": "507f1f77bcf86cd799439015",
      "name": "Citizen Maya",
      "phone": "9000000003"
    },
    "address": "House 45, Street 2, Ward 1",
    "ward": "Ward 1",
    "date": "2024-01-15T00:00:00.000Z",
    "status": "scheduled",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

---

### Update Pickup Status
```http
PUT /api/waste/pickups/:id
```

**Headers:** `Authorization: Bearer <token>`

**Roles:** `officer`, `admin`

**Request Body:**
```json
{
  "status": "picked"
}
```

**Status Values:** `scheduled`, `picked`, `missed`

**Response:** `200 OK`

---

### Add Waste Bin
```http
POST /api/waste/bins
```

**Headers:** `Authorization: Bearer <token>`

**Roles:** `officer`, `admin`

**Request Body:**
```json
{
  "location": "Market Junction",
  "ward": "Ward 1",
  "lat": 10.8505,
  "lng": 76.2711,
  "fillLevel": 0
}
```

**Response:** `201 Created`

---

### List Waste Bins
```http
GET /api/waste/bins
```

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
[
  {
    "_id": "507f1f77bcf86cd79943901a",
    "location": "Market Junction",
    "ward": "Ward 1",
    "lat": 10.8505,
    "lng": 76.2711,
    "fillLevel": 45,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

---

### Update Waste Bin
```http
PUT /api/waste/bins/:id
```

**Headers:** `Authorization: Bearer <token>`

**Roles:** `officer`, `admin`

**Request Body:**
```json
{
  "fillLevel": 75
}
```

**Response:** `200 OK`

---

### Delete Waste Bin
```http
DELETE /api/waste/bins/:id
```

**Headers:** `Authorization: Bearer <token>`

**Roles:** `officer`, `admin`

**Response:** `200 OK`
```json
{
  "message": "Deleted"
}
```

---

### Waste Analytics
```http
GET /api/waste/analytics/summary
```

**Headers:** `Authorization: Bearer <token>`

**Roles:** `officer`, `admin`

**Response:** `200 OK`
```json
{
  "totalPickups": 150,
  "totalBins": 25
}
```

---

## 👨‍💼 Admin Endpoints

### System Summary
```http
GET /api/admin/summary
```

**Headers:** `Authorization: Bearer <token>`

**Roles:** `admin`

**Response:** `200 OK`
```json
{
  "users": 520,
  "jobs": 78,
  "complaints": 135,
  "permits": 42,
  "pickups": 150,
  "bins": 25
}
```

---

### List All Users
```http
GET /api/admin/users
```

**Headers:** `Authorization: Bearer <token>`

**Roles:** `admin`

**Response:** `200 OK`
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Admin User",
    "phone": "9000000001",
    "role": "admin",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
]
```

---

## 🔒 Error Responses

### 400 Bad Request
```json
{
  "message": "Phone already registered"
}
```

### 401 Unauthorized
```json
{
  "message": "No token provided"
}
```
or
```json
{
  "message": "Invalid token"
}
```

### 403 Forbidden
```json
{
  "message": "Forbidden"
}
```

### 404 Not Found
```json
{
  "message": "Not found"
}
```

### 500 Internal Server Error
```json
{
  "message": "Error message details"
}
```

---

## 📊 Rate Limiting

Currently no rate limiting implemented. For production, consider adding:
- Rate limiting middleware (express-rate-limit)
- API key authentication for external access
- Request throttling per user

---

## 🔐 Security Best Practices

1. **Always use HTTPS** in production
2. **Validate input** on both client and server
3. **Sanitize data** before database operations
4. **Use strong JWT secrets** (minimum 32 characters)
5. **Implement rate limiting** to prevent abuse
6. **Log security events** for monitoring
7. **Keep dependencies updated** regularly

---

## 📝 Notes

- All timestamps are in ISO 8601 format (UTC)
- IDs are MongoDB ObjectIds (24 hex characters)
- Passwords are hashed using bcryptjs (never returned in responses)
- JWT tokens expire after 7 days
- Phone numbers should be unique across users

---

**API Version:** 1.0.0  
**Last Updated:** 2024  
**Base URL:** `http://localhost:5000/api`
