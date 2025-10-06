# 📖 Quick Reference Guide - GramConnect Enhanced Features

## 🚀 Quick Start

### Install New Dependencies
```bash
cd backend
npm install express-mongo-sanitize express-rate-limit nodemailer xss-clean
```

### Configure Email (Optional)
Add to `backend/.env`:
```env
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

---

## 📦 Import Cheat Sheet

### Frontend Hooks
```javascript
import { useDebounce } from '../hooks/useDebounce';
import { usePagination } from '../hooks/usePagination';
```

### Frontend Components
```javascript
import Pagination from '../components/Pagination';
import Skeleton from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import FileUpload from '../components/FileUpload';
```

### Frontend Utilities
```javascript
import { exportToCSV, exportToJSON, printPage } from '../utils/export';
```

### Backend Utilities
```javascript
import { sendEmail, sendComplaintStatusEmail } from '../utils/email.js';
import { apiLimiter, authLimiter } from '../middleware/rateLimiter.js';
import { sanitizeMongo, sanitizeXSS, validatePhone } from '../middleware/validator.js';
```

---

## 💡 Quick Usage Examples

### Pagination
```jsx
const { currentData, currentPage, totalPages, goToPage, hasNextPage, hasPrevPage } = 
  usePagination(data, 10);

<Pagination 
  currentPage={currentPage}
  totalPages={totalPages}
  onPageChange={goToPage}
  hasNextPage={hasNextPage}
  hasPrevPage={hasPrevPage}
/>
```

### Debounced Search
```jsx
const [search, setSearch] = useState('');
const debouncedSearch = useDebounce(search, 500);

useEffect(() => {
  if (debouncedSearch) fetchResults(debouncedSearch);
}, [debouncedSearch]);
```

### Loading Skeleton
```jsx
{loading ? (
  <Skeleton type="card" count={3} />
) : (
  <div>Content</div>
)}
```

### Empty State
```jsx
<EmptyState
  icon="💼"
  title="No jobs found"
  message="Check back later!"
  action={() => navigate('/post-job')}
  actionLabel="Post a Job"
/>
```

### File Upload
```jsx
<FileUpload
  onUpload={async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    await api.post('/upload', formData);
  }}
  accept="image/*,.pdf"
  maxSize={5}
/>
```

### Export Data
```jsx
<button onClick={() => exportToCSV(data, 'users')}>
  Export CSV
</button>
```

### Send Email (Backend)
```javascript
import { sendComplaintStatusEmail } from '../utils/email.js';

await sendComplaintStatusEmail(user, complaint, 'resolved');
```

### Rate Limiting (Backend)
```javascript
import { apiLimiter, authLimiter } from '../middleware/rateLimiter.js';

app.use('/api/', apiLimiter);
app.use('/api/auth/login', authLimiter);
```

### Input Sanitization (Backend)
```javascript
import { sanitizeMongo, sanitizeXSS } from '../middleware/validator.js';

app.use(sanitizeMongo);
app.use(sanitizeXSS);
```

---

## 🎨 Component Props

### Pagination
```typescript
{
  currentPage: number,
  totalPages: number,
  onPageChange: (page: number) => void,
  hasNextPage: boolean,
  hasPrevPage: boolean
}
```

### Skeleton
```typescript
{
  type: 'card' | 'table-row' | 'text' | 'circle' | 'stat-card',
  count: number  // default: 1
}
```

### EmptyState
```typescript
{
  icon: string,           // default: '📭'
  title: string,          // default: 'No data found'
  message: string,        // default: 'There are no items to display'
  action?: () => void,    // optional
  actionLabel?: string    // default: 'Add New'
}
```

### FileUpload
```typescript
{
  onUpload: (file: File) => Promise<void>,
  accept: string,         // default: 'image/*,.pdf,.doc,.docx'
  maxSize: number,        // MB, default: 5
  multiple: boolean       // default: false
}
```

---

## 🔧 Hook Returns

### usePagination
```typescript
{
  currentData: Array,
  currentPage: number,
  totalPages: number,
  goToPage: (page: number) => void,
  nextPage: () => void,
  prevPage: () => void,
  hasNextPage: boolean,
  hasPrevPage: boolean
}
```

### useDebounce
```typescript
debouncedValue: any
```

---

## 📧 Email Functions

```javascript
// Generic email
sendEmail({ to, subject, html, text })

// Complaint update
sendComplaintStatusEmail(user, complaint, newStatus)

// Permit update
sendPermitStatusEmail(user, permit, newStatus)

// Job application
sendJobApplicationEmail(user, job)

// Welcome email
sendWelcomeEmail(user)
```

---

## 🔒 Validation Functions

```javascript
// Phone: 10 digits
validatePhone('9876543210') // true

// Email: valid format
validateEmail('user@example.com') // true

// Password: 6+ chars, uppercase, lowercase, number
validatePassword('Pass123') // true
```

---

## 📊 Skeleton Types

```javascript
<Skeleton type="card" />        // Full card skeleton
<Skeleton type="table-row" />   // Table row skeleton
<Skeleton type="text" />        // Text line skeleton
<Skeleton type="circle" />      // Avatar/circle skeleton
<Skeleton type="stat-card" />   // Stat card skeleton
```

---

## 🎯 Common Patterns

### Complete List Page
```jsx
const ListPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const debouncedSearch = useDebounce(search, 500);
  const filtered = data.filter(item => item.name.includes(debouncedSearch));
  const { currentData, ...pagination } = usePagination(filtered, 10);
  
  if (loading) return <Skeleton type="card" count={5} />;
  if (data.length === 0) return <EmptyState />;
  
  return (
    <>
      <input value={search} onChange={(e) => setSearch(e.target.value)} />
      <button onClick={() => exportToCSV(data, 'export')}>Export</button>
      {currentData.map(item => <Card key={item.id} data={item} />)}
      <Pagination {...pagination} />
    </>
  );
};
```

### Form with File Upload
```jsx
const FormPage = () => {
  const [formData, setFormData] = useState({ name: '', file: null });
  
  return (
    <form onSubmit={handleSubmit}>
      <input 
        value={formData.name} 
        onChange={(e) => setFormData({...formData, name: e.target.value})} 
      />
      <FileUpload
        onUpload={(file) => setFormData({...formData, file})}
        accept="image/*"
        maxSize={5}
      />
      <button type="submit">Submit</button>
    </form>
  );
};
```

---

## 🚨 Common Issues & Solutions

### Issue: Pagination not updating
**Solution**: Ensure data array reference changes when filtering

### Issue: Debounce not working
**Solution**: Check delay value and useEffect dependencies

### Issue: Email not sending
**Solution**: Verify EMAIL_USER and EMAIL_PASS in .env

### Issue: Rate limit too strict
**Solution**: Adjust windowMs and max in rateLimiter.js

### Issue: File upload fails
**Solution**: Check maxSize and accept props

---

## 📝 Environment Variables

```env
# Email (Optional)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Rate Limiting (Optional - uses defaults)
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

---

## 🎨 CSS Classes Available

```css
/* Pagination */
.pagination
.pagination-btn
.pagination-number
.pagination-number.active

/* Skeleton */
.skeleton-card
.skeleton-text
.skeleton-circle

/* Empty State */
.empty-state
.empty-state-icon
.empty-state-title

/* File Upload */
.file-upload
.file-upload-area
.upload-progress
```

---

## 📚 Documentation Files

- **ENHANCED_FEATURES.md** - Complete feature documentation
- **ENHANCEMENTS_SUMMARY.md** - Summary of all enhancements
- **QUICK_REFERENCE.md** - This file
- **README.md** - Main documentation
- **API_DOCUMENTATION.md** - API reference

---

## ✅ Quick Checklist

- [ ] Install backend dependencies
- [ ] Configure email in .env
- [ ] Update server.js with security middleware
- [ ] Import hooks where needed
- [ ] Replace spinners with skeletons
- [ ] Add empty states to lists
- [ ] Implement pagination for large lists
- [ ] Add debouncing to search inputs
- [ ] Add export buttons to data tables
- [ ] Test all features

---

**Quick Reference Version**: 1.0  
**Last Updated**: 2024-10-06  
**Total Features**: 9  
**Total Files**: 11  

🚀 **Happy Coding!**
