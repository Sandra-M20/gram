# Complaint Display Fix

## Issue
Complaints were submitting successfully but not appearing in the citizen's dashboard.

## Root Cause
The frontend was not correctly parsing the backend API response structure.

**Backend Response:**
```json
{
  "success": true,
  "count": 5,
  "total": 5,
  "data": [
    { complaint objects }
  ]
}
```

**Frontend Code (Before):**
```javascript
const { data } = await api.get('/complaints');
setComplaints(Array.isArray(data) ? data : []);
// ❌ This sets complaints to the entire response object, not the array
```

**Frontend Code (After):**
```javascript
const { data } = await api.get('/complaints');
const complaintsData = data.data || data;  // ✅ Access nested data property
setComplaints(Array.isArray(complaintsData) ? complaintsData : []);
```

## Changes Made

### File: `frontend/src/pages/ComplaintForm.jsx`

#### 1. Fixed `fetchComplaints` function
```javascript
const fetchComplaints = async () => {
  try {
    const { data } = await api.get('/complaints');
    // Backend returns { success: true, data: [...] }
    const complaintsData = data.data || data;
    setComplaints(Array.isArray(complaintsData) ? complaintsData : []);
  } catch (error) {
    console.error('Failed to load complaints:', error);
    toast.error('Failed to load complaints');
    setComplaints([]);
  } finally {
    setLoading(false);
  }
};
```

#### 2. Enhanced `handleSubmit` with better logging
```javascript
const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    // ... form data preparation ...
    
    const response = await api.post('/complaints', submitData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    
    console.log('Complaint submitted:', response.data);
    toast.success('Complaint submitted successfully!');
    
    // Reset form
    setFormData({ ... });
    setPhoto(null);
    setPhotoPreview(null);
    setShowMap(false);
    setShowForm(false);
    
    // Refresh complaints list
    await fetchComplaints();
  } catch (error) {
    console.error('Submit error:', error);
    const errorMsg = error.response?.data?.message || 'Failed to submit complaint';
    toast.error(errorMsg);
  }
};
```

## Testing Steps

### 1. Clear Browser Cache & Reload
```
Ctrl + Shift + R (Windows/Linux)
Cmd + Shift + R (Mac)
```

### 2. Open Browser Console
```
F12 or Right-click > Inspect > Console tab
```

### 3. Submit a Test Complaint

**Fill in:**
- Title: "Test Complaint Display"
- Category: Road
- Ward: Ward 5
- Priority: Medium
- Description: "Testing if complaint appears in dashboard"

**Click Submit**

### 4. Check Console Output

You should see:
```
Complaint submitted: {
  success: true,
  message: "Complaint filed successfully. Your ticket ID: CMP00001",
  data: { ... complaint object ... }
}
```

### 5. Verify Display

✅ **Expected Results:**
- Success toast appears
- Form closes
- New complaint appears at the top of the list
- Status badge shows "Pending" (red)
- All details are visible (title, description, category, ward, date)

❌ **If Still Not Showing:**
Check console for errors in `fetchComplaints`:
```javascript
// Look for this log
Failed to load complaints: [error details]
```

## Common Issues & Solutions

### Issue 1: Complaints Array is Empty
**Check:**
```javascript
// In browser console, after page load:
console.log('Complaints:', complaints);
```

**Solution:**
- Verify user is logged in as citizen
- Check backend is running
- Verify MongoDB connection
- Check if user has any complaints in database

### Issue 2: Status Badge Not Showing
**Problem:** Status value mismatch

**Solution:** Already fixed in `getStatusBadge`:
```javascript
const badges = {
  'Pending': 'danger',
  'In Progress': 'warning',
  'Resolved': 'success',
  'Rejected': 'secondary'
};
```

### Issue 3: "No complaints filed yet" Shows
**Possible Causes:**
1. API returned empty array
2. Response parsing failed
3. User has no complaints in database

**Debug:**
```javascript
// Add this temporarily in fetchComplaints:
console.log('Raw API response:', data);
console.log('Parsed complaints:', complaintsData);
console.log('Is array?', Array.isArray(complaintsData));
```

## API Response Structure Reference

### GET /api/complaints
```json
{
  "success": true,
  "count": 2,
  "total": 2,
  "page": 1,
  "pages": 1,
  "data": [
    {
      "_id": "...",
      "complaintId": "CMP00001",
      "name": "John Doe",
      "phone": "1234567890",
      "ward": "Ward 5",
      "category": "road",
      "title": "Pothole Issue",
      "description": "Large pothole...",
      "photos": ["/uploads/complaints/..."],
      "location": {
        "address": "Market Road",
        "coordinates": {
          "lat": 9.2648,
          "lng": 76.5604
        }
      },
      "status": "Pending",
      "priority": "high",
      "citizen": {
        "_id": "...",
        "name": "John Doe",
        "phone": "1234567890"
      },
      "timeline": [...],
      "createdAt": "2025-10-09T06:00:00.000Z",
      "updatedAt": "2025-10-09T06:00:00.000Z"
    }
  ]
}
```

### POST /api/complaints
```json
{
  "success": true,
  "message": "Complaint filed successfully. Your ticket ID: CMP00001",
  "data": {
    // Single complaint object
  },
  "aiSuggestion": {
    "suggestedCategory": "road",
    "confidence": 0.95,
    "urgency": "high"
  }
}
```

## Verification Checklist

- [ ] Backend server is running
- [ ] Frontend server is running
- [ ] User is logged in as citizen
- [ ] Browser console shows no errors
- [ ] Submit complaint shows success toast
- [ ] Console logs "Complaint submitted: ..."
- [ ] Complaint appears in list immediately
- [ ] Status badge is visible and correct color
- [ ] All complaint details are displayed
- [ ] Date is formatted correctly

## Next Steps

If complaints still don't appear:

1. **Check Backend Logs**
   - Look for GET /api/complaints request
   - Verify query filters
   - Check if citizen ID matches

2. **Check Database**
   ```javascript
   // In MongoDB
   db.complaints.find({ citizen: ObjectId("...") })
   ```

3. **Verify Auth Token**
   - Check localStorage for token
   - Verify token is sent in API headers
   - Check token is not expired

4. **Test with Different User**
   - Create new citizen account
   - Submit complaint
   - Check if it appears

## Success Criteria

✅ Complaint submission works  
✅ Success message appears  
✅ Complaint appears in list immediately  
✅ Status badge shows correctly  
✅ All details are visible  
✅ No console errors  
✅ Page doesn't need manual refresh
