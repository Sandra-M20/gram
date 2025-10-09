import { useState, useEffect, useRef } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';

const ComplaintForm = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    subject: '',
    category: 'Roads',
    description: '',
    location: '',
    ward: '',
    priority: 'Medium',
    photo: null,
    photoPreview: null,
    gpsCoordinates: null
  });
  const [showForm, setShowForm] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    fetchComplaints();
  }, []);

  useEffect(() => {
    return () => {
      // Cleanup camera stream on unmount
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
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

  const getLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
        return;
      }
      
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          reject(error);
        }
      );
    });
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setShowCamera(true);
    } catch (error) {
      toast.error('Failed to access camera. Please check permissions.');
      console.error('Camera error:', error);
    }
  };

  const capturePhoto = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0);

    // Get location
    try {
      const coords = await getLocation();
      setFormData(prev => ({ ...prev, gpsCoordinates: coords }));
      toast.success(`Location captured: ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`);
    } catch (error) {
      toast.warning('Could not get location. Photo captured without GPS.');
    }

    // Convert canvas to blob
    canvas.toBlob((blob) => {
      const file = new File([blob], 'complaint-photo.jpg', { type: 'image/jpeg' });
      const preview = URL.createObjectURL(blob);
      
      setFormData(prev => ({
        ...prev,
        photo: file,
        photoPreview: preview
      }));

      // Stop camera
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      setShowCamera(false);
      toast.success('Photo captured successfully!');
    }, 'image/jpeg', 0.8);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    const preview = URL.createObjectURL(file);
    setFormData(prev => ({
      ...prev,
      photo: file,
      photoPreview: preview
    }));

    // Try to get location
    try {
      const coords = await getLocation();
      setFormData(prev => ({ ...prev, gpsCoordinates: coords }));
      toast.success('Location captured');
    } catch (error) {
      console.log('Location not available');
    }
  };

  const uploadToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'gramconnect'); // You need to create this in Cloudinary
    
    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/YOUR_CLOUD_NAME/image/upload`,
        {
          method: 'POST',
          body: formData
        }
      );
      const data = await response.json();
      return data.secure_url;
    } catch (error) {
      console.error('Cloudinary upload error:', error);
      throw error;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);

    try {
      let photoUrl = null;
      
      // Upload photo to Cloudinary if exists
      if (formData.photo) {
        toast.info('Uploading photo...');
        photoUrl = await uploadToCloudinary(formData.photo);
      }

      const complaintData = {
        subject: formData.subject,
        category: formData.category,
        description: formData.description,
        location: formData.location,
        ward: formData.ward,
        priority: formData.priority,
        photo: photoUrl,
        gpsCoordinates: formData.gpsCoordinates
      };

      const { data } = await api.post('/complaints', complaintData);
      
      toast.success(`Complaint submitted! ID: ${data.complaintId || data._id}`);
      
      // Reset form
      setFormData({
        subject: '',
        category: 'Roads',
        description: '',
        location: '',
        ward: '',
        priority: 'Medium',
        photo: null,
        photoPreview: null,
        gpsCoordinates: null
      });
      
      setShowForm(false);
      fetchComplaints();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit complaint');
    } finally {
      setUploading(false);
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

  const getPriorityBadge = (priority) => {
    const badges = {
      Low: 'secondary',
      Medium: 'warning',
      High: 'danger'
    };
    return badges[priority] || 'secondary';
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
            {/* Category */}
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                className="form-select"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
              >
                <option value="Roads">Roads</option>
                <option value="Water Supply">Water Supply</option>
                <option value="Waste Management">Waste Management</option>
                <option value="Electricity">Electricity</option>
                <option value="Street Lights">Street Lights</option>
                <option value="Drainage">Drainage</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Subject */}
            <div className="form-group">
              <label className="form-label">Subject *</label>
              <input
                type="text"
                className="form-input"
                placeholder="Brief title of the issue"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                required
              />
            </div>

            {/* Description */}
            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea
                className="form-textarea"
                placeholder="Describe the issue in detail..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows="5"
                required
              />
            </div>

            {/* Location */}
            <div className="form-group">
              <label className="form-label">Location *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., Main Street, near Bus Stop"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                required
              />
            </div>

            {/* Ward */}
            <div className="form-group">
              <label className="form-label">Ward *</label>
              <select
                className="form-select"
                value={formData.ward}
                onChange={(e) => setFormData({ ...formData, ward: e.target.value })}
                required
              >
                <option value="">Select Ward</option>
                {[...Array(15)].map((_, i) => (
                  <option key={i + 1} value={i + 1}>Ward {i + 1}</option>
                ))}
              </select>
            </div>

            {/* Priority */}
            <div className="form-group">
              <label className="form-label">Priority *</label>
              <select
                className="form-select"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                required
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            {/* Photo Upload */}
            <div className="form-group">
              <label className="form-label">Photo (Optional)</label>
              <div className="flex gap-2 mb-2">
                <button
                  type="button"
                  className="btn secondary"
                  onClick={startCamera}
                >
                  📷 Capture Photo
                </button>
                <label className="btn outline" style={{ cursor: 'pointer' }}>
                  📁 Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>

              {/* Camera View */}
              {showCamera && (
                <div className="mb-2" style={{ position: 'relative' }}>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    style={{ width: '100%', maxHeight: '400px', borderRadius: 'var(--radius)' }}
                  />
                  <button
                    type="button"
                    className="btn primary"
                    onClick={capturePhoto}
                    style={{ position: 'absolute', bottom: '10px', left: '50%', transform: 'translateX(-50%)' }}
                  >
                    📸 Capture
                  </button>
                </div>
              )}

              {/* Photo Preview */}
              {formData.photoPreview && (
                <div className="mt-2">
                  <img
                    src={formData.photoPreview}
                    alt="Preview"
                    style={{ width: '100%', maxHeight: '300px', objectFit: 'contain', borderRadius: 'var(--radius)' }}
                  />
                  {formData.gpsCoordinates && (
                    <div className="mt-2 p-2" style={{ background: 'var(--bg-light)', borderRadius: 'var(--radius-sm)' }}>
                      <strong>📍 Location:</strong> {formData.gpsCoordinates.lat.toFixed(6)}, {formData.gpsCoordinates.lng.toFixed(6)}
                    </div>
                  )}
                  <button
                    type="button"
                    className="btn danger btn-sm mt-2"
                    onClick={() => setFormData({ ...formData, photo: null, photoPreview: null, gpsCoordinates: null })}
                  >
                    Remove Photo
                  </button>
                </div>
              )}
            </div>

            <canvas ref={canvasRef} style={{ display: 'none' }} />

            <button type="submit" className="btn primary" disabled={uploading}>
              {uploading ? 'Submitting...' : 'Submit Complaint'}
            </button>
          </form>
        </div>
      )}

      {/* Complaints List */}
      <div className="grid">
        {complaints.length === 0 ? (
          <div className="card text-center">
            <p>No complaints filed yet</p>
          </div>
        ) : (
          complaints.map((complaint) => (
            <div key={complaint._id} className="card">
              <div className="flex-between mb-2">
                <h3 style={{ color: 'var(--primary-blue)' }}>{complaint.subject || complaint.title}</h3>
                <span className={`badge ${getStatusBadge(complaint.status)}`}>
                  {complaint.status?.replace('_', ' ')}
                </span>
              </div>
              
              {complaint.complaintId && (
                <div className="mb-2" style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--primary-blue)' }}>
                  ID: {complaint.complaintId}
                </div>
              )}

              <p className="mb-2">{complaint.description}</p>
              
              {complaint.photo && (
                <img
                  src={complaint.photo}
                  alt="Complaint"
                  style={{ width: '100%', maxHeight: '200px', objectFit: 'cover', borderRadius: 'var(--radius)', marginBottom: '1rem' }}
                />
              )}

              <div className="flex gap-2 mb-2" style={{ flexWrap: 'wrap' }}>
                <span className="badge primary">{complaint.category}</span>
                {complaint.ward && <span className="badge secondary">📍 Ward {complaint.ward}</span>}
                {complaint.priority && <span className={`badge ${getPriorityBadge(complaint.priority)}`}>
                  {complaint.priority} Priority
                </span>}
              </div>

              {complaint.location && (
                <div className="mb-2" style={{ fontSize: '0.9rem' }}>
                  <strong>Location:</strong> {complaint.location}
                </div>
              )}

              {complaint.gpsCoordinates && (
                <div className="mb-2" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  📍 GPS: {complaint.gpsCoordinates.lat?.toFixed(4)}, {complaint.gpsCoordinates.lng?.toFixed(4)}
                </div>
              )}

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
