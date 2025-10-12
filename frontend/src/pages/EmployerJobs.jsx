import { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';

const EmployerJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    company: '',
    pay: '',
    skills: '',
    ward: ''
  });

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const { data } = await api.get('/jobs');
      const payload = Array.isArray(data?.data) ? data.data : data;
      setJobs(Array.isArray(payload) ? payload : []);
    } catch (error) {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const jobData = {
        ...formData,
        pay: parseFloat(formData.pay),
        skills: formData.skills.split(',').map(s => s.trim()).filter(Boolean)
      };

      if (editingJob) {
        // Backend exposes PATCH /api/jobs/:id (not PUT)
        await api.patch(`/jobs/${editingJob._id}`, jobData);
        toast.success('Job updated successfully');
      } else {
        await api.post('/jobs', jobData);
        toast.success('Job posted successfully');
      }

      setFormData({ title: '', description: '', category: '', company: '', pay: '', skills: '', ward: '' });
      setShowForm(false);
      setEditingJob(null);
      fetchJobs();
    } catch (error) {
      toast.error('Failed to save job');
    }
  };

  const handleEdit = (job) => {
    setEditingJob(job);
    setFormData({
      title: job.title,
      description: job.description,
      category: job.category || '',
      company: job.company || '',
      pay: job.pay || '',
      skills: job.skills?.join(', ') || '',
      ward: job.ward || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this job?')) return;
    try {
      await api.delete(`/jobs/${id}`);
      toast.success('Job deleted');
      fetchJobs();
    } catch (error) {
      toast.error('Failed to delete job');
    }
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
        <h1>💼 Manage Jobs</h1>
        <p>Create and manage your job postings</p>
      </div>

      <div className="flex-between mb-3">
        <h2>Your Job Postings ({jobs.length})</h2>
        <button
          className="btn primary"
          onClick={() => {
            setShowForm(!showForm);
            setEditingJob(null);
            setFormData({ title: '', description: '', category: '', company: '', pay: '', skills: '', ward: '' });
          }}
        >
          {showForm ? 'Cancel' : '+ Post New Job'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-3">
          <h3 className="card-header">{editingJob ? 'Edit Job' : 'Post New Job'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Job Title *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., Panchayat Office Assistant"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea
                className="form-textarea"
                placeholder="Describe the job role and responsibilities..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows="5"
                required
              />
            </div>

            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Category</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., Government, Technology"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Company</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., Kerala Panchayat"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Monthly Pay (₹)</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="e.g., 25000"
                  value={formData.pay}
                  onChange={(e) => setFormData({ ...formData, pay: e.target.value })}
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
            </div>

            <div className="form-group">
              <label className="form-label">Required Skills (comma-separated)</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., MS Office, Malayalam Typing, Communication"
                value={formData.skills}
                onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
              />
            </div>

            <button type="submit" className="btn primary">
              {editingJob ? 'Update Job' : 'Post Job'}
            </button>
          </form>
        </div>
      )}

      <div className="grid">
        {jobs.length === 0 ? (
          <div className="card text-center">
            <p>No jobs posted yet</p>
          </div>
        ) : (
          jobs.map((job) => (
            <div key={job._id} className="card">
              <div className="flex-between mb-2">
                <h3 style={{ color: 'var(--primary-blue)', margin: 0 }}>{job.title}</h3>
                <span className="badge success">Active</span>
              </div>

              <p style={{ marginBottom: '1rem' }}>{job.description}</p>

              <div className="flex gap-2 mb-2">
                {job.category && <span className="badge primary">{job.category}</span>}
                {job.ward && <span className="badge secondary">📍 {job.ward}</span>}
              </div>

              {job.company && (
                <div className="mb-2">
                  <strong>Company:</strong> {job.company}
                </div>
              )}

              {job.pay && (
                <div className="mb-2" style={{ fontSize: '1.2rem', fontWeight: '600', color: 'var(--success)' }}>
                  ₹{job.pay.toLocaleString()}/month
                </div>
              )}

              {job.skills && job.skills.length > 0 && (
                <div className="mb-2">
                  <strong>Skills:</strong>
                  <div className="flex gap-1 mt-1" style={{ flexWrap: 'wrap' }}>
                    {job.skills.map((skill, idx) => (
                      <span key={idx} className="badge secondary" style={{ fontSize: '0.8rem' }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ 
                fontSize: '0.85rem', 
                color: 'var(--text-muted)', 
                marginBottom: '1rem',
                paddingTop: '0.75rem',
                borderTop: '1px solid var(--border-color)'
              }}>
                Posted on {new Date(job.createdAt).toLocaleDateString()}
              </div>

              <div className="flex gap-1">
                <button className="btn btn-sm primary" onClick={() => handleEdit(job)}>
                  Edit
                </button>
                <button className="btn btn-sm danger" onClick={() => handleDelete(job._id)}>
                  Delete
                </button>
                <button className="btn btn-sm outline">
                  View Applications
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default EmployerJobs;
