# GramConnect Enhancement Summary

## Features to Implement

### 1. **Complaint Form Enhancements**
- ✅ Add Complaint ID generation and display
- ✅ Photo capture with camera
- ✅ Automatic location tagging (GPS coordinates)
- ✅ Upload to Cloudinary
- ✅ Priority field (Low/Medium/High)
- ✅ Location field
- ✅ Subject field

### 2. **Building Permit Enhancements**
- ✅ Complete form with all fields:
  - Applicant Details (Name, Phone, Email, Address)
  - Property Details (Address, Ward, Survey Number, Plot Area, Building Type)
  - Construction Details (Proposed Area, Floors, Cost, Start Date, Completion Date)
  - Architect Details (Name, License, Contact)
- ✅ PDF upload for documents (Building Plan, Site Plan, Ownership Proof)
- ✅ Upload to Cloudinary
- ✅ Application ID generation
- ✅ Track status in "My Applications"

### 3. **Waste Management Enhancements**
- ✅ Complete pickup request form with:
  - Name, Phone, Address, Ward
  - Waste Type dropdown (Bulk Waste, Electronic Waste, Construction Debris, Hazardous, Garden Waste)
  - Quantity field
  - Description
  - Preferred Date
  - Preferred Time (Morning/Afternoon/Evening)
- ✅ Request ID generation
- ✅ Multiple waste type options

## Implementation Steps

### Step 1: Install Required Packages
```bash
cd frontend
npm install axios
```

### Step 2: Setup Cloudinary
1. Create account at https://cloudinary.com
2. Get your cloud name, API key, and API secret
3. Add to backend .env file:
```
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Step 3: Backend Setup
Install cloudinary in backend:
```bash
cd backend
npm install cloudinary multer multer-storage-cloudinary
```

### Step 4: Update Files
The following files need to be updated:
- `frontend/src/pages/ComplaintForm.jsx` - Enhanced with photo capture & location
- `frontend/src/pages/BuildingPermit.jsx` - Complete form with PDF upload
- `frontend/src/pages/WasteManagement.jsx` - Enhanced with all waste types
- `backend/src/routes/complaints.js` - Add Cloudinary upload
- `backend/src/routes/building-permits.js` - Add PDF upload
- `backend/src/models/Complaint.js` - Add new fields
- `backend/src/models/BuildingPermit.js` - Add all fields
- `backend/src/models/WastePickup.js` - Add new fields

## New Features Overview

### Complaint Form
```javascript
{
  complaintId: "COMP-2024-001",
  subject: "Pothole on Main Street",
  category: "Roads",
  description: "Large pothole...",
  location: "Main Street, Ward 5",
  ward: "5",
  priority: "High",
  photo: "cloudinary_url",
  gpsCoordinates: { lat: 10.8505, lng: 76.2711 },
  status: "open"
}
```

### Building Permit
```javascript
{
  applicationId: "BP-2024-001",
  applicant: {
    name: "Rajesh Nair",
    phone: "9876543210",
    email: "rajesh@example.com",
    address: "Plot 123"
  },
  property: {
    address: "Plot 123, Green Valley",
    ward: "4",
    surveyNumber: "SY/456/2024",
    plotArea: 2000,
    buildingType: "Residential"
  },
  construction: {
    proposedArea: 1500,
    floors: 2,
    estimatedCost: 4500000,
    startDate: "2025-02-01",
    completionDate: "2025-08-01"
  },
  architect: {
    name: "Architect Sharma",
    license: "ARC/KL/2024/001",
    contact: "9999888877"
  },
  documents: {
    buildingPlan: "cloudinary_pdf_url",
    sitePlan: "cloudinary_pdf_url",
    ownershipProof: "cloudinary_pdf_url"
  },
  status: "submitted"
}
```

### Waste Pickup
```javascript
{
  requestId: "WR-2024-001",
  name: "Arjun Kumar",
  phone: "9988776655",
  address: "House 45, MG Road",
  ward: "5",
  wasteType: "Bulk Waste",
  quantity: "100 kg",
  description: "Old furniture, appliances",
  preferredDate: "2025-01-15",
  preferredTime: "Morning",
  status: "scheduled"
}
```

## Testing Instructions

### Test Complaint Form:
1. Login as citizen
2. Go to Complaints
3. Click "New Complaint"
4. Fill all fields
5. Click "Capture Photo" - allow camera access
6. Photo will show with GPS coordinates
7. Submit - get Complaint ID

### Test Building Permit:
1. Login as citizen
2. Go to Building Permit
3. Click "Apply for Permit"
4. Fill all sections
5. Upload 3 PDFs
6. Submit - get Application ID
7. Track in "My Applications"

### Test Waste Management:
1. Login as citizen
2. Go to Waste Management
3. Click "Request Special Pickup"
4. Select waste type
5. Fill details
6. Submit - get Request ID
7. View in "My Requests"

## Notes
- Camera access requires HTTPS or localhost
- GPS requires user permission
- Cloudinary free tier: 25GB storage, 25GB bandwidth/month
- PDF max size: 10MB recommended
- Photos max size: 5MB recommended
