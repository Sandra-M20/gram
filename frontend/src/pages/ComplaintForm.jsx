import { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';

const ComplaintForm = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'road',
    ward: ''
  });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const { data } = await api.get('/complaints');
      setComplaints(data);
    } catch (error) {
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/complaints', formData);
      toast.success('Complaint submitted successfully!');
      setFormData({ title: '', description: '', category: 'road', ward: '' });
      setShowForm(false);
      fetchComplaints();
    } catch (error) {
      toast.error('Failed to submit complaint');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      open: 'danger',
      in_progress: 'warning',
      resolved: 'success',
      rejected: 'secondary'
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
        <h1>📝 File a Complaint</h1>
        <p>Report issues related to roads, waste, water, electricity, and more</p>
      </div>

      <div className="flex-between mb-3">
        <h2>Your Complaints</h2>
        <button className="btn primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ New Complaint'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-3">
          <h3 className="card-header">Submit New Complaint</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Title</label>
              <input
                type="text"
                className="form-input"
                placeholder="Brief title of the issue"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-select"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <option value="road">Road</option>
                <option value="waste">Waste</option>
                <option value="water">Water</option>
                <option value="electricity">Electricity</option>
                <option value="other">Other</option>
              </select>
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
              <label className="form-label">Description</label>
              <textarea
                className="form-textarea"
                placeholder="Describe the issue in detail..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows="5"
              />
            </div>

            <button type="submit" className="btn primary">
              Submit Complaint
            </button>
          </form>
        </div>
      )}

      <div className="grid">
        {complaints.length === 0 ? (
          <div className="card text-center">
            <p>No complaints filed yet</p>
          </div>
        ) : (
          complaints.map((complaint) => (
            <div key={complaint._id} className="card">
              <div className="flex-between mb-2">
                <h3 style={{ color: 'var(--primary-blue)' }}>{complaint.title}</h3>
                <span className={`badge ${getStatusBadge(complaint.status)}`}>
                  {complaint.status.replace('_', ' ')}
                </span>
              </div>
              <p className="mb-2">{complaint.description}</p>
              <div className="flex gap-2">
                <span className="badge primary">{complaint.category}</span>
                {complaint.ward && <span className="badge secondary">📍 {complaint.ward}</span>}
              </div>
              <div className="mt-2" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Filed on {new Date(complaint.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ComplaintForm;
