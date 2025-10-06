import { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';

const BuildingPermit = () => {
  const [permits, setPermits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    address: '',
    ward: '',
    planUrl: '',
    notes: ''
  });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchPermits();
  }, []);

  const fetchPermits = async () => {
    try {
      const { data } = await api.get('/building-permits');
      setPermits(data);
    } catch (error) {
      toast.error('Failed to load permits');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/building-permits', formData);
      toast.success('Building permit application submitted!');
      setFormData({ address: '', ward: '', planUrl: '', notes: '' });
      setShowForm(false);
      fetchPermits();
    } catch (error) {
      toast.error('Failed to submit application');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      submitted: 'primary',
      under_review: 'warning',
      approved: 'success',
      rejected: 'danger'
    };
    return badges[status] || 'secondary';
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
              />
            </div>

            <div className="form-group">
              <label className="form-label">Building Plan URL</label>
              <input
                type="url"
                className="form-input"
                placeholder="https://example.com/plan.pdf"
                value={formData.planUrl}
                onChange={(e) => setFormData({ ...formData, planUrl: e.target.value })}
              />
              <small style={{ color: 'var(--text-muted)' }}>
                Upload your building plan to a cloud service and paste the link here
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
                  {permit.status.replace('_', ' ')}
                </span>
              </div>
              <div className="mb-2">
                <strong>Address:</strong> {permit.address}
              </div>
              {permit.ward && (
                <div className="mb-2">
                  <span className="badge secondary">📍 {permit.ward}</span>
                </div>
              )}
              {permit.planUrl && (
                <div className="mb-2">
                  <a href={permit.planUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm outline">
                    View Plan
                  </a>
                </div>
              )}
              {permit.notes && (
                <div className="mt-2 p-2" style={{ background: 'var(--bg-light)', borderRadius: 'var(--radius-sm)' }}>
                  <strong>Notes:</strong> {permit.notes}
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
