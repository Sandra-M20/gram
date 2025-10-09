import { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import AnimatedPage from '../components/AnimatedPage';
import api from '../utils/api';

const CertificateRequest = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    certificateType: 'birth',
    purpose: '',
    applicantDetails: {
      fullName: '',
      fatherName: '',
      motherName: '',
      dateOfBirth: '',
      address: '',
      ward: '',
      aadharNumber: '',
      rationCardNumber: ''
    }
  });
  const [loading, setLoading] = useState(false);

  const certificateTypes = [
    { value: 'birth', label: 'Birth Certificate', icon: '👶' },
    { value: 'death', label: 'Death Certificate', icon: '🕊️' },
    { value: 'income', label: 'Income Certificate', icon: '💰' },
    { value: 'residence', label: 'Residence Certificate', icon: '🏠' },
    { value: 'caste', label: 'Caste Certificate', icon: '📜' },
    { value: 'community', label: 'Community Certificate', icon: '👥' },
    { value: 'nativity', label: 'Nativity Certificate', icon: '🌍' },
    { value: 'other', label: 'Other', icon: '📄' }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post('/certificates', formData);
      toast.success('Certificate application submitted! You will be notified about the status.');
      setFormData({
        certificateType: 'birth',
        purpose: '',
        applicantDetails: {
          fullName: '',
          fatherName: '',
          motherName: '',
          dateOfBirth: '',
          address: '',
          ward: '',
          aadharNumber: '',
          rationCardNumber: ''
        }
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit application');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatedPage>
      <div className="container" style={{ maxWidth: '900px', padding: '40px 20px' }}>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 style={{ textAlign: 'center', marginBottom: '10px' }}>📄 Certificate Request</h1>
          <p style={{ textAlign: 'center', color: '#666', marginBottom: '30px' }}>
            Apply for various certificates online with AI-powered verification
          </p>
        </motion.div>

        {/* Certificate Type Selection */}
        <motion.div
          style={{ marginBottom: '30px' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <h3 style={{ marginBottom: '15px' }}>Select Certificate Type</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px' }}>
            {certificateTypes.map((cert) => (
              <motion.button
                key={cert.value}
                type="button"
                className={`card ${formData.certificateType === cert.value ? 'selected' : ''}`}
                onClick={() => setFormData(prev => ({ ...prev, certificateType: cert.value }))}
                style={{
                  padding: '20px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  border: formData.certificateType === cert.value ? '2px solid #0b5ed7' : '1px solid #e0e0e0',
                  background: formData.certificateType === cert.value ? '#e7f3ff' : 'white'
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>{cert.icon}</div>
                <div style={{ fontSize: '14px', fontWeight: '500' }}>{cert.label}</div>
              </motion.button>
            ))}
          </div>
        </motion.div>

        <motion.form
          className="card"
          onSubmit={handleSubmit}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <h3 style={{ marginTop: 0 }}>Application Details</h3>

          <div className="form-group">
            <label>Purpose of Certificate *</label>
            <input
              type="text"
              name="purpose"
              value={formData.purpose}
              onChange={handleChange}
              className="form-input"
              placeholder="e.g., School admission, Job application"
              required
            />
          </div>

          <h4 style={{ marginTop: '30px', marginBottom: '15px' }}>Applicant Information</h4>

          <div className="form-group">
            <label>Full Name *</label>
            <input
              type="text"
              name="applicantDetails.fullName"
              value={formData.applicantDetails.fullName}
              onChange={handleChange}
              className="form-input"
              placeholder="As per official documents"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div className="form-group">
              <label>Father's Name</label>
              <input
                type="text"
                name="applicantDetails.fatherName"
                value={formData.applicantDetails.fatherName}
                onChange={handleChange}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label>Mother's Name</label>
              <input
                type="text"
                name="applicantDetails.motherName"
                value={formData.applicantDetails.motherName}
                onChange={handleChange}
                className="form-input"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div className="form-group">
              <label>Date of Birth</label>
              <input
                type="date"
                name="applicantDetails.dateOfBirth"
                value={formData.applicantDetails.dateOfBirth}
                onChange={handleChange}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label>Ward *</label>
              <input
                type="text"
                name="applicantDetails.ward"
                value={formData.applicantDetails.ward}
                onChange={handleChange}
                className="form-input"
                placeholder="Ward number"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Address *</label>
            <textarea
              name="applicantDetails.address"
              value={formData.applicantDetails.address}
              onChange={handleChange}
              className="form-textarea"
              rows="3"
              placeholder="Full residential address"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div className="form-group">
              <label>Aadhar Number</label>
              <input
                type="text"
                name="applicantDetails.aadharNumber"
                value={formData.applicantDetails.aadharNumber}
                onChange={handleChange}
                className="form-input"
                placeholder="XXXX-XXXX-XXXX"
                maxLength="12"
              />
            </div>

            <div className="form-group">
              <label>Ration Card Number</label>
              <input
                type="text"
                name="applicantDetails.rationCardNumber"
                value={formData.applicantDetails.rationCardNumber}
                onChange={handleChange}
                className="form-input"
              />
            </div>
          </div>

          <motion.button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '20px' }}
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {loading ? 'Submitting...' : '🤖 Submit with AI Verification'}
          </motion.button>
        </motion.form>

        <motion.div
          className="card"
          style={{ marginTop: '30px', background: '#fff3cd' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <h3 style={{ marginTop: 0 }}>📋 Processing Information</h3>
          <ul style={{ lineHeight: '1.8', color: '#555' }}>
            <li>AI will verify your documents automatically</li>
            <li>Processing time: 3-7 working days</li>
            <li>Certificate fee: ₹50 (payable online)</li>
            <li>You will receive email and SMS notifications</li>
            <li>Track status in your dashboard</li>
          </ul>
        </motion.div>
      </div>
    </AnimatedPage>
  );
};

export default CertificateRequest;
