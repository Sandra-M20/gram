# Complaint Submission Fix Summary

## Issues Fixed

### 1. **Backend Route Updates** (`complaintRoutes.js`)
- ✅ Changed from `upload.array('photos', 5)` to `upload.single('photo')` to match frontend
- ✅ Added `protect` middleware to ensure authenticated users
- ✅ Get `name` and `phone` from authenticated user (`req.user`)
- ✅ Fixed status to use 'Pending' instead of 'open' (matches model enum)
- ✅ Fixed location structure to match model:
  ```javascript
  {
    address: string,
    coordinates: {
      lat: number,
      lng: number
    }
  }
  ```
- ✅ Handle priority from request or AI suggestion

### 2. **Frontend Updates** (`ComplaintForm.jsx`)
- ✅ Updated `getStatusBadge` to handle both 'Pending' and 'open' status formats

## Root Causes

1. **Mismatch in file upload field name**: Backend expected `photos[]` but frontend sent `photo`
2. **Missing user authentication**: Backend required `name` and `phone` but frontend didn't send them
3. **Status value mismatch**: Model uses 'Pending' but code used 'open'
4. **Location structure mismatch**: Model expects nested coordinates object

## How to Test

### 1. Start Backend Server
```bash
cd backend
npm start
```

### 2. Start Frontend Server
```bash
cd frontend
npm start
```

### 3. Test Complaint Submission

#### **Login as Citizen**
- Email: citizen@test.com
- Password: password123

#### **File a Complaint**
1. Click "Complaints" in navigation
2. Click "+ New Complaint"
3. Fill in the form:
   - **Title**: "Test Pothole Issue"
   - **Category**: Road
   - **Ward**: Ward 5
   - **Priority**: High
   - **Description**: "Large pothole causing problems"
   
4. **Add Photo** (Optional):
   - Click "📸 Take Photo" OR "🖼️ Upload from Gallery"
   - Select/capture an image
   
5. **Mark Location**:
   - Search for a location OR click on map
   - Verify location is marked
   
6. Click "Submit Complaint"

#### **Expected Result**
- ✅ Success toast: "Complaint submitted successfully!"
- ✅ Complaint appears in the list below
- ✅ Status badge shows as "Pending" (red)
- ✅ No console errors

## API Endpoint Details

### POST /api/complaints
**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Body (FormData):**
```javascript
{
  title: string (required)
  description: string (required)
  category: string (required) // 'road', 'waste', 'water', 'electricity', 'other'
  ward: string (required)
  priority: string // 'low', 'medium', 'high'
  location: JSON string // { lat: number, lng: number, address: string }
  photo: File (optional)
}
```

**Response:**
```json
{
  "success": true,
  "message": "Complaint filed successfully. Your ticket ID: CMP00001",
  "data": {
    "_id": "...",
    "complaintId": "CMP00001",
    "title": "...",
    "status": "Pending",
    ...
  }
}
```

## Status Values

The system uses these status values:
- **Pending** (🔴 Red) - Just submitted
- **In Progress** (🟡 Yellow) - Being worked on
- **Resolved** (🟢 Green) - Issue fixed
- **Rejected** (⚫ Gray) - Not valid

## Troubleshooting

### If you still get 500 error:

1. **Check backend console** for detailed error message
2. **Verify user is authenticated** - Check if token is valid
3. **Check uploads directory exists**: `backend/uploads/complaints/`
4. **Verify MongoDB connection** is working
5. **Check notification services** - They might fail but shouldn't break submission

### Common Issues:

**"Please provide all required fields"**
- Make sure title, description, category, and ward are filled

**"Only image files are allowed"**
- Upload only image files (jpg, png, etc.)

**"File too large"**
- Maximum file size is 2MB

**Location not saving**
- Ensure location object has lat, lng, and address properties

## Files Modified

1. `backend/src/routes/complaintRoutes.js` - Main complaint route handler
2. `frontend/src/pages/ComplaintForm.jsx` - Status badge mapping

## Next Steps

After successful submission:
1. Officers can view complaints in their dashboard
2. Officers can update status to "In Progress" or "Resolved"
3. Citizens can track their complaints in real-time
4. AI categorization runs automatically
5. Notifications are sent (if configured)

## Coco Chatbot Integration

The Coco chatbot is now available to help users:
- Click the 🤖 button in bottom-right corner
- Ask questions in English or Malayalam
- Get step-by-step guidance for filing complaints
- Learn about photo upload and location tagging

**Example questions:**
- "How do I file a complaint?"
- "How to add photo?"
- "Track my complaint"
- "പരാതി എങ്ങനെ സമർപ്പിക്കാം?" (Malayalam)
