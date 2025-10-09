# Complete Implementation Guide - Enhanced Features

## ✅ What Has Been Created

### 1. **ComplaintFormEnhanced.jsx**
Location: `frontend/src/pages/ComplaintFormEnhanced.jsx`

**Features:**
- ✅ Photo capture with camera
- ✅ Automatic GPS location tagging
- ✅ Upload to Cloudinary
- ✅ Complaint ID generation
- ✅ Complete form with all fields:
  - Category (Roads, Water, Waste, Electricity, etc.)
  - Subject
  - Description
  - Location
  - Ward
  - Priority (Low/Medium/High)
  - Photo with GPS coordinates

### 2. **BuildingPermitEnhanced.jsx**
Location: `frontend/src/pages/BuildingPermitEnhanced.jsx`

**Features:**
- ✅ Complete multi-section form
- ✅ PDF upload for 3 documents
- ✅ Upload to Cloudinary
- ✅ Application ID generation
- ✅ All required fields:
  - **Applicant Details:** Name, Phone, Email, Address
  - **Property Details:** Address, Ward, Survey Number, Plot Area, Building Type
  - **Construction Details:** Proposed Area, Floors, Cost, Start/Completion Dates
  - **Architect Details:** Name, License, Contact
  - **Documents:** Building Plan, Site Plan, Ownership Proof (PDF)

### 3. **WasteManagementEnhanced.jsx**
Location: `frontend/src/pages/WasteManagementEnhanced.jsx`

**Features:**
- ✅ Complete pickup request form
- ✅ Request ID generation
- ✅ Multiple waste types:
  - Bulk Waste
  - Electronic Waste
  - Construction Debris
  - Hazardous Waste
  - Garden Waste
  - Medical Waste
- ✅ All required fields:
  - Name, Phone, Address, Ward
  - Waste Type, Quantity, Description
  - Preferred Date, Preferred Time
- ✅ Collection schedule tab
- ✅ Waste bins map

---

## 🚀 How to Implement

### Step 1: Replace Old Files

**Option A: Rename and use new files**
```bash
cd frontend/src/pages

# Backup old files
mv ComplaintForm.jsx ComplaintForm.old.jsx
mv BuildingPermit.jsx BuildingPermit.old.jsx
mv WasteManagement.jsx WasteManagement.old.jsx

# Rename new files
mv ComplaintFormEnhanced.jsx ComplaintForm.jsx
mv BuildingPermitEnhanced.jsx BuildingPermit.jsx
mv WasteManagementEnhanced.jsx WasteManagement.jsx
```

**Option B: Copy content manually**
- Open `ComplaintFormEnhanced.jsx` → Copy all content → Paste into `ComplaintForm.jsx`
- Open `BuildingPermitEnhanced.jsx` → Copy all content → Paste into `BuildingPermit.jsx`
- Open `WasteManagementEnhanced.jsx` → Copy all content → Paste into `WasteManagement.jsx`

### Step 2: Setup Cloudinary

1. **Create Cloudinary Account:**
   - Go to https://cloudinary.com
   - Sign up for free account
   - Note your Cloud Name, API Key, API Secret

2. **Create Upload Preset:**
   - Login to Cloudinary Dashboard
   - Go to Settings → Upload
   - Scroll to "Upload presets"
   - Click "Add upload preset"
   - Name it: `gramconnect`
   - Signing Mode: `Unsigned`
   - Save

3. **Update Frontend Code:**
   In all three enhanced files, replace `YOUR_CLOUD_NAME` with your actual cloud name:
   ```javascript
   // Find this line in each file:
   `https://api.cloudinary.com/v1_1/YOUR_CLOUD_NAME/image/upload`
   
   // Replace with:
   `https://api.cloudinary.com/v1_1/your_actual_cloud_name/image/upload`
   ```

### Step 3: Update Backend Models

Create/Update these model files:

**backend/src/models/Complaint.js:**
```javascript
import mongoose from 'mongoose';

const complaintSchema = new mongoose.Schema({
  complaintId: {
    type: String,
    unique: true,
    default: () => `COMP-${Date.now()}`
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  subject: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Roads', 'Water Supply', 'Waste Management', 'Electricity', 'Street Lights', 'Drainage', 'Other']
  },
  description: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  ward: {
    type: String,
    required: true
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
  },
  photo: String,
  gpsCoordinates: {
    lat: Number,
    lng: Number
  },
  status: {
    type: String,
    enum: ['open', 'in_progress', 'resolved', 'rejected'],
    default: 'open'
  },
  officerRemarks: String
}, { timestamps: true });

export default mongoose.model('Complaint', complaintSchema);
```

**backend/src/models/BuildingPermit.js:**
```javascript
import mongoose from 'mongoose';

const buildingPermitSchema = new mongoose.Schema({
  applicationId: {
    type: String,
    unique: true,
    default: () => `BP-${Date.now()}`
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  applicant: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: String,
    address: { type: String, required: true }
  },
  property: {
    address: { type: String, required: true },
    ward: { type: String, required: true },
    surveyNumber: { type: String, required: true },
    plotArea: { type: Number, required: true },
    buildingType: {
      type: String,
      enum: ['Residential', 'Commercial', 'Industrial', 'Mixed Use', 'Renovation'],
      required: true
    }
  },
  construction: {
    proposedArea: { type: Number, required: true },
    floors: { type: Number, required: true },
    estimatedCost: { type: Number, required: true },
    startDate: { type: Date, required: true },
    completionDate: { type: Date, required: true }
  },
  architect: {
    name: { type: String, required: true },
    license: { type: String, required: true },
    contact: { type: String, required: true }
  },
  documents: {
    buildingPlan: String,
    sitePlan: String,
    ownershipProof: String
  },
  status: {
    type: String,
    enum: ['submitted', 'under_review', 'approved', 'rejected'],
    default: 'submitted'
  },
  officerRemarks: String
}, { timestamps: true });

export default mongoose.model('BuildingPermit', buildingPermitSchema);
```

**backend/src/models/WastePickup.js:**
```javascript
import mongoose from 'mongoose';

const wastePickupSchema = new mongoose.Schema({
  requestId: {
    type: String,
    unique: true,
    default: () => `WR-${Date.now()}`
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  address: {
    type: String,
    required: true
  },
  ward: {
    type: String,
    required: true
  },
  wasteType: {
    type: String,
    enum: ['Bulk Waste', 'Electronic Waste', 'Construction Debris', 'Hazardous Waste', 'Garden Waste', 'Medical Waste'],
    required: true
  },
  quantity: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  preferredDate: {
    type: Date,
    required: true
  },
  preferredTime: {
    type: String,
    enum: ['Morning', 'Afternoon', 'Evening'],
    required: true
  },
  status: {
    type: String,
    enum: ['scheduled', 'in_progress', 'completed', 'cancelled'],
    default: 'scheduled'
  }
}, { timestamps: true });

export default mongoose.model('WastePickup', wastePickupSchema);
```

### Step 4: Update Backend Routes

**backend/src/routes/complaints.js:**
```javascript
import { Router } from 'express';
import Complaint from '../models/Complaint.js';
import { auth } from '../middleware/auth.js';

const router = Router();

// Get all complaints for logged-in user
router.get('/', auth, async (req, res) => {
  try {
    const complaints = await Complaint.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new complaint
router.post('/', auth, async (req, res) => {
  try {
    const complaint = await Complaint.create({
      ...req.body,
      userId: req.user.id
    });
    res.status(201).json(complaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
```

**backend/src/routes/building-permits.js:**
```javascript
import { Router } from 'express';
import BuildingPermit from '../models/BuildingPermit.js';
import { auth } from '../middleware/auth.js';

const router = Router();

// Get all permits for logged-in user
router.get('/', auth, async (req, res) => {
  try {
    const permits = await BuildingPermit.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(permits);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new permit application
router.post('/', auth, async (req, res) => {
  try {
    const permit = await BuildingPermit.create({
      ...req.body,
      userId: req.user.id
    });
    res.status(201).json(permit);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
```

**backend/src/routes/waste.js:**
```javascript
import { Router } from 'express';
import WastePickup from '../models/WastePickup.js';
import { auth } from '../middleware/auth.js';

const router = Router();

// Get all pickups for logged-in user
router.get('/pickups', auth, async (req, res) => {
  try {
    const pickups = await WastePickup.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(pickups);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new pickup request
router.post('/pickups', auth, async (req, res) => {
  try {
    const pickup = await WastePickup.create({
      ...req.body,
      userId: req.user.id
    });
    res.status(201).json(pickup);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get waste bins (mock data for now)
router.get('/bins', async (req, res) => {
  const mockBins = [
    { _id: '1', location: 'Main Street', ward: '1', lat: 10.8505, lng: 76.2711, fillLevel: 45 },
    { _id: '2', location: 'Park Road', ward: '2', lat: 10.8525, lng: 76.2731, fillLevel: 78 },
    { _id: '3', location: 'Market Area', ward: '3', lat: 10.8545, lng: 76.2751, fillLevel: 92 }
  ];
  res.json(mockBins);
});

export default router;
```

### Step 5: Register Routes in Main App

**backend/src/index.js** (or **app.js**):
```javascript
import complaintRoutes from './routes/complaints.js';
import buildingPermitRoutes from './routes/building-permits.js';
import wasteRoutes from './routes/waste.js';

// Register routes
app.use('/api/complaints', complaintRoutes);
app.use('/api/building-permits', buildingPermitRoutes);
app.use('/api/waste', wasteRoutes);
```

---

## 🧪 Testing Instructions

### Test Complaint Form:
1. Login as citizen (9000000003 / Citizen@123)
2. Go to Complaints page
3. Click "+ New Complaint"
4. Fill form:
   - Category: Roads
   - Subject: Pothole on Main Street
   - Description: Large pothole causing accidents
   - Location: Main Street, near bus stop
   - Ward: 5
   - Priority: High
5. Click "📷 Capture Photo" or "📁 Upload Photo"
6. If capturing: Allow camera access → Click Capture
7. GPS coordinates will be captured automatically
8. Submit form
9. You'll see: "Complaint submitted! ID: COMP-1234567890"

### Test Building Permit:
1. Login as citizen
2. Go to Building Permit
3. Click "+ Apply for Permit"
4. Fill all sections (see guide above for sample data)
5. Upload 3 PDF files
6. Submit
7. You'll see: "Application submitted! ID: BP-1234567890"

### Test Waste Management:
1. Login as citizen
2. Go to Waste Management
3. Click "+ Request Special Pickup"
4. Fill form:
   - Name: Arjun Kumar
   - Phone: 9988776655
   - Address: House 45, MG Road
   - Ward: 5
   - Waste Type: Bulk Waste
   - Quantity: 100 kg
   - Description: Old furniture, appliances
   - Preferred Date: Tomorrow
   - Preferred Time: Morning
5. Submit
6. You'll see: "Pickup request submitted! Request ID: WR-1234567890"

---

## 📝 Important Notes

### Cloudinary Setup:
- **Free Tier:** 25GB storage, 25GB bandwidth/month
- **Image max size:** 5MB recommended
- **PDF max size:** 10MB recommended
- **Upload preset must be "Unsigned"** for frontend uploads

### Camera Access:
- Requires **HTTPS** or **localhost**
- User must grant camera permission
- Works on mobile and desktop browsers

### GPS Location:
- Requires user permission
- May not work in all browsers
- Fallback: Photo uploads without GPS still work

### File Uploads:
- Only PDF files accepted for building permits
- Only image files accepted for complaints
- File size validation included

---

## 🔧 Troubleshooting

### Issue: "Failed to access camera"
**Solution:** 
- Check browser permissions
- Use HTTPS or localhost
- Try different browser

### Issue: "Cloudinary upload failed"
**Solution:**
- Check cloud name is correct
- Verify upload preset exists and is unsigned
- Check file size limits

### Issue: "Location not captured"
**Solution:**
- Grant location permission in browser
- Photo will still upload without GPS
- Location is optional

### Issue: "PDF upload not working"
**Solution:**
- Ensure file is PDF format
- Check file size < 10MB
- Verify Cloudinary preset allows raw uploads

---

## ✅ Summary

You now have:
1. ✅ Enhanced Complaint Form with photo capture & GPS
2. ✅ Complete Building Permit form with PDF uploads
3. ✅ Enhanced Waste Management with all waste types
4. ✅ Complaint/Application/Request ID generation
5. ✅ Cloudinary integration for file storage
6. ✅ Complete backend models and routes

**Next Steps:**
1. Replace old files with enhanced versions
2. Setup Cloudinary account
3. Update backend models
4. Test all features
5. Deploy!

🎉 **All features are now ready to use!**
