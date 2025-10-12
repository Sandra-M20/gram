import { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';

const EmployerApplications = () => {
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState('');

  useEffect(() => {
    fetchJobs();
  }, []);

  useEffect(() => {
    if (selectedJob) {
      fetchApplications(selectedJob);
    }
  }, [selectedJob]);

  const fetchJobs = async () => {
    try {
      const { data } = await api.get('/jobs');
      const payload = Array.isArray(data?.data) ? data.data : data;
      const list = Array.isArray(payload) ? payload : [];
      setJobs(list);
      if (list.length > 0) {
        setSelectedJob(list[0]._id);
      }
    } catch (error) {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const fetchApplications = async (jobId) => {
    try {
      const { data } = await api.get(`/jobs/${jobId}/applications`);
      const payload = Array.isArray(data?.data) ? data.data : data;
      setApplications(Array.isArray(payload) ? payload : []);
    } catch (error) {
      toast.error('Failed to load applications');
      setApplications([]);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'primary',
      review: 'warning',
      accepted: 'success',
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

  const selectedJobData = jobs.find(j => j._id === selectedJob);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📨 Job Applications</h1>
        <p>Review and manage applications for your job postings</p>
      </div>

      {jobs.length === 0 ? (
        <div className="card text-center">
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💼</div>
          <h3>No Jobs Posted Yet</h3>
          <p style={{ color: 'var(--text-muted)' }}>Post a job to start receiving applications</p>
        </div>
      ) : (
        <>
          <div className="card mb-3">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Select Job</label>
              <select
                className="form-select"
                value={selectedJob}
                onChange={(e) => setSelectedJob(e.target.value)}
              >
                {jobs.map((job) => (
                  <option key={job._id} value={job._id}>
                    {job.title} ({job.company || 'No company'})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedJobData && (
            <div className="card mb-3" style={{ background: 'var(--bg-light)' }}>
              <h3 style={{ color: 'var(--primary-blue)', marginBottom: '0.75rem' }}>
                {selectedJobData.title}
              </h3>
              <p style={{ marginBottom: '1rem' }}>{selectedJobData.description}</p>
              <div className="flex gap-2">
                {selectedJobData.category && (
                  <span className="badge primary">{selectedJobData.category}</span>
                )}
                {selectedJobData.pay && (
                  <span className="badge success">₹{selectedJobData.pay.toLocaleString()}/mo</span>
                )}
                <span className="badge secondary">
                  {applications.length} Application{applications.length !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          )}

          <h2 className="mb-2">Applications ({applications.length})</h2>

          {applications.length === 0 ? (
            <div className="card text-center">
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
              <p style={{ color: 'var(--text-muted)' }}>No applications received yet</p>
            </div>
          ) : (
            <div className="grid">
              {applications.map((app) => (
                <div key={app._id} className="card">
                  <div className="flex-between mb-2">
                    <div>
                      <h3 style={{ color: 'var(--primary-blue)', margin: 0 }}>
                        {app.seeker?.name || 'Unknown Applicant'}
                      </h3>
                      <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                        {app.seeker?.phone || 'No phone'}
                      </div>
                    </div>
                    <span className={`badge ${getStatusBadge(app.status)}`}>
                      {app.status}
                    </span>
                  </div>

                  {app.coverLetter && (
                    <div className="mt-2 p-2" style={{ 
                      background: 'var(--bg-light)', 
                      borderRadius: 'var(--radius-sm)',
                      borderLeft: '3px solid var(--primary-blue)'
                    }}>
                      <strong style={{ display: 'block', marginBottom: '0.5rem' }}>
                        Cover Letter:
                      </strong>
                      <p style={{ margin: 0, lineHeight: '1.6' }}>{app.coverLetter}</p>
                    </div>
                  )}

                  {app.resumeUrl && (
                    <div className="mt-2">
                      <a
                        href={app.resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm outline"
                      >
                        📄 View Resume
                      </a>
                    </div>
                  )}

                  <div style={{ 
                    fontSize: '0.85rem', 
                    color: 'var(--text-muted)', 
                    marginTop: '1rem',
                    paddingTop: '0.75rem',
                    borderTop: '1px solid var(--border-color)'
                  }}>
                    Applied on {new Date(app.createdAt).toLocaleDateString()}
                  </div>

                  <div className="flex gap-1 mt-2">
                    <button className="btn btn-sm success">
                      ✓ Accept
                    </button>
                    <button className="btn btn-sm danger">
                      ✗ Reject
                    </button>
                    <button className="btn btn-sm outline">
                      Contact
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default EmployerApplications;
