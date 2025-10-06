import { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';
import './JobPortal.css';

const JobPortal = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicationData, setApplicationData] = useState({
    coverLetter: '',
    resumeUrl: ''
  });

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

  const handleApply = async (jobId) => {
    try {
      await api.post(`/jobs/${jobId}/apply`, applicationData);
      toast.success('Application submitted successfully!');
      setSelectedJob(null);
      setApplicationData({ coverLetter: '', resumeUrl: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Application failed');
    }
  };

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         job.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !categoryFilter || job.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const categories = [...new Set(jobs.map(j => j.category).filter(Boolean))];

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
      </div>

      <div className="job-stats">
        <div className="stat-badge">
          <strong>{filteredJobs.length}</strong> jobs available
        </div>
      </div>

      <div className="jobs-list">
        {filteredJobs.length === 0 ? (
          <div className="empty-state card">
            <p>No jobs found matching your criteria</p>
          </div>
        ) : (
          filteredJobs.map((job) => (
            <div key={job._id} className="job-card card">
              <div className="job-header">
                <div>
                  <h3 className="job-title">{job.title}</h3>
                  <p className="job-company">{job.company}</p>
                </div>
                <div className="job-pay">₹{job.pay?.toLocaleString()}/month</div>
              </div>

              <p className="job-description">{job.description}</p>

              <div className="job-meta">
                {job.category && <span className="badge primary">{job.category}</span>}
                {job.ward && <span className="badge secondary">📍 {job.ward}</span>}
              </div>

              {job.skills && job.skills.length > 0 && (
                <div className="job-skills">
                  <strong>Required Skills:</strong>
                  <div className="skills-list">
                    {job.skills.map((skill, idx) => (
                      <span key={idx} className="skill-tag">{skill}</span>
                    ))}
                  </div>
                </div>
              )}

              <button
                className="btn primary w-full mt-2"
                onClick={() => setSelectedJob(job)}
              >
                Apply Now
              </button>
            </div>
          ))
        )}
      </div>

      {selectedJob && (
        <div className="modal-overlay" onClick={() => setSelectedJob(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Apply for {selectedJob.title}</h2>
              <button className="modal-close" onClick={() => setSelectedJob(null)}>×</button>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Cover Letter</label>
                <textarea
                  className="form-textarea"
                  placeholder="Tell us why you're a great fit for this role..."
                  value={applicationData.coverLetter}
                  onChange={(e) => setApplicationData({ ...applicationData, coverLetter: e.target.value })}
                  rows="6"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Resume URL (Optional)</label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="https://example.com/resume.pdf"
                  value={applicationData.resumeUrl}
                  onChange={(e) => setApplicationData({ ...applicationData, resumeUrl: e.target.value })}
                />
              </div>

              <div className="modal-actions">
                <button className="btn secondary" onClick={() => setSelectedJob(null)}>
                  Cancel
                </button>
                <button className="btn primary" onClick={() => handleApply(selectedJob._id)}>
                  Submit Application
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobPortal;
