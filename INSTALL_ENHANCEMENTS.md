# 🔧 Installing Enhanced Features - GramConnect

This guide will help you install and configure all the new enhancements added to GramConnect.

---

## 📋 Prerequisites

- GramConnect base project already set up
- Node.js and npm installed
- MongoDB running

---

## 🚀 Installation Steps

### Step 1: Install Backend Dependencies

```bash
cd c:\Users\USER\OneDrive\Desktop\PROJS\GramConnect\backend

npm install express-mongo-sanitize express-rate-limit nodemailer xss-clean
```

**Expected Output:**
```
added 4 packages in 5s
```

**Packages Installed:**
- `express-mongo-sanitize` - Prevents NoSQL injection
- `express-rate-limit` - API rate limiting
- `nodemailer` - Email notifications
- `xss-clean` - XSS attack prevention

---

### Step 2: Configure Email (Optional but Recommended)

#### For Gmail:

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to Google Account → Security
   - 2-Step Verification → App passwords
   - Select "Mail" and "Other (Custom name)"
   - Copy the 16-character password

3. **Update `.env` file**:

```env
# Email Configuration
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-16-char-app-password
```

#### For Other Email Providers:

```env
# For Outlook
EMAIL_SERVICE=hotmail
EMAIL_USER=your-email@outlook.com
EMAIL_PASS=your-password

# For Yahoo
EMAIL_SERVICE=yahoo
EMAIL_USER=your-email@yahoo.com
EMAIL_PASS=your-password

# For Custom SMTP
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_USER=your-email@example.com
EMAIL_PASS=your-password
```

---

### Step 3: Update Backend Server

Edit `backend/src/server.js` and add the security middleware:

```javascript
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import { connectDB } from './config/db.js';

// Import new middleware
import { apiLimiter } from './middleware/rateLimiter.js';
import { sanitizeMongo, sanitizeXSS } from './middleware/validator.js';

// Import routes
import authRoutes from './routes/auth.js';
import jobRoutes from './routes/jobs.js';
import buildingPermitRoutes from './routes/buildingPermits.js';
import complaintRoutes from './routes/complaints.js';
import wasteRoutes from './routes/waste.js';
import adminRoutes from './routes/admin.js';

dotenv.config();

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || '*', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

// Add security middleware (NEW)
app.use(sanitizeMongo);
app.use(sanitizeXSS);

app.get('/', (req, res) => res.send('GramConnect API running'));

// Apply rate limiting to all API routes (NEW)
app.use('/api/', apiLimiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/building-permits', buildingPermitRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/waste', wasteRoutes);
app.use('/api/admin', adminRoutes);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}).catch((err) => {
  console.error('Failed to connect DB', err);
  process.exit(1);
});
```

---

### Step 4: Add Email Notifications to Routes (Optional)

#### Example: Complaint Status Updates

Edit `backend/src/routes/complaints.js`:

```javascript
import { Router } from 'express';
import Complaint from '../models/Complaint.js';
import { auth, requireRole } from '../middleware/auth.js';
import { sendComplaintStatusEmail } from '../utils/email.js'; // NEW

const router = Router();

// ... existing routes ...

// Update status (officer/admin) - ENHANCED
router.put('/:id/status', auth, requireRole('officer', 'admin'), async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await Complaint.findByIdAndUpdate(
      req.params.id, 
      { status }, 
      { new: true }
    ).populate('citizen', 'name phone');
    
    // Send email notification (NEW)
    if (updated.citizen) {
      await sendComplaintStatusEmail(updated.citizen, updated, status);
    }
    
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
```

#### Example: Building Permit Updates

Edit `backend/src/routes/buildingPermits.js`:

```javascript
import { sendPermitStatusEmail } from '../utils/email.js'; // NEW

// Update status - officer/admin - ENHANCED
router.put('/:id/status', auth, requireRole('officer', 'admin'), async (req, res) => {
  try {
    const { status, notes } = req.body;
    const permit = await BuildingPermit.findByIdAndUpdate(
      req.params.id,
      { status, notes },
      { new: true }
    ).populate('applicant', 'name phone');
    
    // Send email notification (NEW)
    if (permit.applicant) {
      await sendPermitStatusEmail(permit.applicant, permit, status);
    }
    
    res.json(permit);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
```

---

### Step 5: Frontend - No Installation Needed!

All frontend enhancements use existing dependencies. Just import and use:

```javascript
// Import hooks
import { useDebounce } from '../hooks/useDebounce';
import { usePagination } from '../hooks/usePagination';

// Import components
import Pagination from '../components/Pagination';
import Skeleton from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import FileUpload from '../components/FileUpload';

// Import utilities
import { exportToCSV, exportToJSON } from '../utils/export';
```

---

### Step 6: Test the Installation

#### Test Backend Security:

```bash
# Start backend
cd backend
npm run dev
```

**Check console for:**
```
Server running on port 5000
MongoDB connected
```

#### Test Email (if configured):

Create a test route in `backend/src/server.js`:

```javascript
import { sendEmail } from './utils/email.js';

app.get('/test-email', async (req, res) => {
  const result = await sendEmail({
    to: 'test@example.com',
    subject: 'Test Email',
    html: '<h1>Test successful!</h1>',
    text: 'Test successful!'
  });
  res.json(result);
});
```

Visit: `http://localhost:5000/test-email`

#### Test Rate Limiting:

Make multiple rapid requests to any API endpoint. After 100 requests in 15 minutes, you should see:

```json
{
  "message": "Too many requests from this IP, please try again later."
}
```

---

### Step 7: Update Frontend Pages

#### Example: Enhanced Job Portal

Edit `frontend/src/pages/JobPortal.jsx`:

```javascript
import { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { useDebounce } from '../hooks/useDebounce'; // NEW
import { usePagination } from '../hooks/usePagination'; // NEW
import Pagination from '../components/Pagination'; // NEW
import Skeleton from '../components/Skeleton'; // NEW
import EmptyState from '../components/EmptyState'; // NEW
import { exportToCSV } from '../utils/export'; // NEW
import './JobPortal.css';

const JobPortal = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  
  // Use debounce for search (NEW)
  const debouncedSearch = useDebounce(searchQuery, 500);
  
  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const { data } = await api.get('/jobs');
      setJobs(data);
    } catch (error) {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch = job.title.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
                         job.description.toLowerCase().includes(debouncedSearch.toLowerCase());
    const matchesCategory = !categoryFilter || job.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Use pagination (NEW)
  const { 
    currentData, 
    currentPage, 
    totalPages, 
    goToPage, 
    hasNextPage, 
    hasPrevPage 
  } = usePagination(filteredJobs, 10);

  const categories = [...new Set(jobs.map(j => j.category).filter(Boolean))];

  // Show skeleton while loading (NEW)
  if (loading) {
    return (
      <div className="page-container">
        <Skeleton type="card" count={5} />
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>💼 Job Portal</h1>
        <p>Find local employment opportunities in your panchayat</p>
      </div>

      <div className="job-filters card">
        <div className="filter-group">
          <input
            type="text"
            className="form-input"
            placeholder="Search jobs by title or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <select
            className="form-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        {/* Export button (NEW) */}
        <button 
          className="btn primary" 
          onClick={() => exportToCSV(jobs, 'jobs')}
        >
          📥 Export CSV
        </button>
      </div>

      <div className="job-stats">
        <div className="stat-badge">
          <strong>{filteredJobs.length}</strong> jobs available
        </div>
      </div>

      {/* Show empty state if no jobs (NEW) */}
      {filteredJobs.length === 0 ? (
        <EmptyState
          icon="💼"
          title="No jobs found"
          message="No jobs match your search criteria. Try adjusting your filters."
        />
      ) : (
        <>
          <div className="jobs-list">
            {currentData.map((job) => (
              <div key={job._id} className="job-card card">
                {/* Job card content */}
                <h3>{job.title}</h3>
                <p>{job.description}</p>
              </div>
            ))}
          </div>

          {/* Pagination (NEW) */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={goToPage}
            hasNextPage={hasNextPage}
            hasPrevPage={hasPrevPage}
          />
        </>
      )}
    </div>
  );
};

export default JobPortal;
```

---

## ✅ Verification Checklist

After installation, verify:

- [ ] Backend starts without errors
- [ ] Security middleware active (check logs)
- [ ] Rate limiting works (test with multiple requests)
- [ ] Email sends successfully (if configured)
- [ ] Frontend components import without errors
- [ ] Pagination works on lists
- [ ] Search debouncing reduces API calls
- [ ] Skeletons show while loading
- [ ] Empty states display correctly
- [ ] File upload validates files
- [ ] Export functions work

---

## 🐛 Troubleshooting

### Issue: "Cannot find module 'express-rate-limit'"
**Solution**: Run `npm install` in backend directory

### Issue: Email not sending
**Solution**: 
1. Check EMAIL_USER and EMAIL_PASS in .env
2. For Gmail, use App Password, not regular password
3. Check console for error messages

### Issue: "sanitizeMongo is not a function"
**Solution**: Check import statement:
```javascript
import { sanitizeMongo, sanitizeXSS } from './middleware/validator.js';
```

### Issue: Rate limit too strict
**Solution**: Adjust in `backend/src/middleware/rateLimiter.js`:
```javascript
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200, // Increase this number
  // ...
});
```

### Issue: Frontend components not found
**Solution**: Check file paths match exactly:
- `src/hooks/useDebounce.js`
- `src/components/Pagination.jsx`
- etc.

---

## 📊 Performance Testing

### Test Pagination:
1. Create 50+ items in database
2. Navigate through pages
3. Verify only 10 items render at a time

### Test Debouncing:
1. Open browser DevTools → Network tab
2. Type in search box rapidly
3. Verify API calls only after 500ms pause

### Test Rate Limiting:
```bash
# Use a tool like Apache Bench
ab -n 150 -c 10 http://localhost:5000/api/jobs
```

Should see rate limit after 100 requests.

---

## 🎯 Next Steps

1. **Customize email templates** in `backend/src/utils/email.js`
2. **Adjust rate limits** based on your needs
3. **Add more export formats** (PDF, Excel)
4. **Implement file upload backend** for actual file storage
5. **Add more skeleton types** for different layouts

---

## 📚 Additional Resources

- **ENHANCED_FEATURES.md** - Complete feature documentation
- **QUICK_REFERENCE.md** - Quick usage guide
- **ENHANCEMENTS_SUMMARY.md** - Summary of improvements
- **API_DOCUMENTATION.md** - API reference

---

## 🎉 Congratulations!

All enhancements are now installed and ready to use!

**Installation Time**: 10-15 minutes  
**Difficulty**: Easy  
**Impact**: High  

🚀 **Your GramConnect is now significantly enhanced!**
