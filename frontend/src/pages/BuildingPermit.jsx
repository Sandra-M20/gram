import { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';

const BuildingPermit = () => {
  const [permits, setPermits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    applicantName: '',
    phone: '',
    email: '',
    address: '',
    ward: '',
    buildingType: 'Residential',
    area: '',
    purpose: '',
    notes: ''
  });
  const [selectedDocs, setSelectedDocs] = useState([]); // PDFs
  const [showForm, setShowForm] = useState(false);

  const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

  useEffect(() => {
    fetchPermits();
  }, []);

  const fetchPermits = async () => {
    try {
      const { data } = await api.get('/building-permits');
      // Backend returns { success, data: [...] } for this route
      const list = data?.data || data;
      setPermits(Array.isArray(list) ? list : []);
    } catch (error) {
      toast.error('Failed to load permits');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Basic validations
      const phoneOk = /^\d{10}$/.test(formData.phone);
      if (!phoneOk) {
        toast.error('Enter a valid 10-digit phone number');
        return;
      }
      if (selectedDocs.length === 0) {
        toast.error('Please attach at least one PDF document');
        return;
      }

      // Build multipart FormData as expected by backend (documents[])
      const fd = new FormData();
      fd.append('applicantName', formData.applicantName);
      fd.append('phone', formData.phone);
      if (formData.email) fd.append('email', formData.email);
      fd.append('address', formData.address);
      fd.append('ward', formData.ward);
      fd.append('buildingType', formData.buildingType);
      fd.append('area', formData.area);
      fd.append('purpose', formData.purpose);
      // Optional: location and notes are not required by backend; ignore or include as needed
      selectedDocs.forEach((file) => fd.append('documents', file));

      const { data: resp } = await api.post('/building-permits', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const ref = resp?.data?.referenceNumber || resp?.data?.reference || resp?.data?.permit?.referenceNumber;
      const fee = resp?.data?.feeCalculation?.total;
      const msg = resp?.message || (ref ? `Application submitted. Reference: ${ref}` : 'Building permit application submitted!');
      toast.success(fee ? `${msg} | Fee: ₹${fee}` : msg);
      setFormData({
        applicantName: '',
        phone: '',
        email: '',
        address: '',
        ward: '',
        buildingType: 'Residential',
        area: '',
        purpose: '',
        notes: ''
      });
      setSelectedDocs([]);
      setShowForm(false);
      fetchPermits();
    } catch (error) {
      const msg = error.response?.data?.message || error.message || 'Failed to submit application';
      toast.error(msg);
    }
  };

  const getStatusBadge = (status) => {
    const key = String(status || '')
      .toLowerCase()
      .replace(/\s+/g, '_');
    const badges = {
      submitted: 'primary',
      under_review: 'warning',
      approved: 'success',
      payment_pending: 'warning',
      completed: 'success',
      rejected: 'danger'
    };
    return badges[key] || 'secondary';
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🏗️ Building Permit</h1>
        <p>Apply for building permits and track your application status</p>
      </div>

      <div className="flex-between mb-3">
        <h2>Your Applications</h2>
        <button className="btn primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ New Application'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-3">
          <h3 className="card-header">New Building Permit Application</h3>
          <form onSubmit={handleSubmit}>
            {/* Applicant Details */}
            <div className="form-group">
              <label className="form-label">Applicant Name *</label>
              <input
                type="text"
                className="form-input"
                placeholder="Your full name"
                value={formData.applicantName}
                onChange={(e) => setFormData({ ...formData, applicantName: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone *</label>
              <input
                type="tel"
                className="form-input"
                placeholder="10-digit phone number"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email (Optional)</label>
              <input
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Property Address *</label>
              <input
                type="text"
                className="form-input"
                placeholder="Enter complete address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Ward</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., Ward 1"
                value={formData.ward}
                onChange={(e) => setFormData({ ...formData, ward: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Building Type *</label>
              <select
                className="form-select"
                value={formData.buildingType}
                onChange={(e) => setFormData({ ...formData, buildingType: e.target.value })}
                required
              >
                <option>Residential</option>
                <option>Commercial</option>
                <option>Industrial</option>
                <option>Agricultural</option>
                <option>Mixed Use</option>
                <option>Others</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Plot/Building Area (sq ft) *</label>
              <input
                type="number"
                className="form-input"
                placeholder="e.g., 1200"
                value={formData.area}
                onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                required
                min="1"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Purpose *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., New construction / Renovation"
                value={formData.purpose}
                onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                required
              />
            </div>

            {/* PDF Documents Upload */}
            <div className="form-group">
              <label className="form-label">Upload Documents (PDF) *</label>
              <input
                type="file"
                className="form-input"
                accept="application/pdf"
                multiple
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  const invalid = files.find(f => f.type !== 'application/pdf' || f.size > 5 * 1024 * 1024);
                  if (invalid) {
                    toast.error('Only PDF files up to 5MB are allowed');
                    return;
                  }
                  setSelectedDocs(files);
                }}
                required
              />
              {selectedDocs.length > 0 && (
                <div className="mt-1" style={{ fontSize: '0.9rem' }}>
                  <strong>Selected:</strong>
                  <ul style={{ marginTop: '0.5rem' }}>
                    {selectedDocs.map((f, idx) => (
                      <li key={idx}>📄 {f.name}</li>
                    ))}
                  </ul>
                </div>
              )}
              <small style={{ color: 'var(--text-muted)' }}>
                Up to 10 PDFs, max 5MB each
              </small>
            </div>

            <div className="form-group">
              <label className="form-label">Additional Notes</label>
              <textarea
                className="form-textarea"
                placeholder="Any additional information..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows="4"
              />
            </div>

            <button type="submit" className="btn primary">
              Submit Application
            </button>
          </form>
        </div>
      )}

      <div className="grid">
        {permits.length === 0 ? (
          <div className="card text-center">
            <p>No permit applications yet</p>
          </div>
        ) : (
          permits.map((permit) => (
            <div key={permit._id} className="card">
              <div className="flex-between mb-2">
                <h3 style={{ color: 'var(--primary-blue)' }}>Building Permit</h3>
                <span className={`badge ${getStatusBadge(permit.status)}`}>
                  {String(permit.status || '').replace(/_/g, ' ')}
                </span>
              </div>
              {permit.referenceNumber && (
                <div className="mb-2" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--primary-blue)' }}>
                  Reference: {permit.referenceNumber}
                </div>
              )}
              <div className="mb-2">
                <strong>Address:</strong> {permit.address}
              </div>
              {permit.ward && (
                <div className="mb-2">
                  <span className="badge secondary">📍 {permit.ward}</span>
                </div>
              )}
              {permit.payment && (
                <div className="mb-2" style={{ fontSize: '0.9rem' }}>
                  <strong>Fee:</strong> ₹{permit.payment.amount || 0} {' '}
                  <span className={`badge ${permit.payment.status === 'Success' ? 'success' : permit.payment.status === 'Pending' ? 'warning' : 'danger'}`}
                    style={{ marginLeft: '0.5rem' }}>
                    {permit.payment.status || 'Pending'}
                  </span>
                </div>
              )}
              {permit.documents && permit.documents.length > 0 && (
                <div className="mb-2">
                  <div><strong>Documents:</strong></div>
                  <ul style={{ marginTop: '0.5rem' }}>
                    {permit.documents.map((doc, i) => {
                      const path = typeof doc === 'string' ? doc : doc.path;
                      const label = typeof doc === 'string' ? (doc.split('/').pop() || `Document ${i + 1}`) : (doc.name || `Document ${i + 1}`);
                      return (
                        <li key={i}>
                          <a
                            href={`${API_ORIGIN}${path}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-sm outline"
                          >
                            {label}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
              {(permit.notes || permit.remarks) && (
                <div className="mt-2 p-2" style={{ background: 'var(--bg-light)', borderRadius: 'var(--radius-sm)' }}>
                  <strong>Notes:</strong> {permit.notes || permit.remarks}
                </div>
              )}
              <div className="mt-2" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Applied on {new Date(permit.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default BuildingPermit;
