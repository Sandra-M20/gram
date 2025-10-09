import { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import AnimatedPage from '../components/AnimatedPage';
import api from '../utils/api';

const CalamityReport = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    type: 'flood',
    location: {
      address: '',
      ward: '',
      coordinates: { lat: '', lng: '' }
    },
    description: '',
    affectedArea: '',
    estimatedDamage: '',
    cropType: ''
  });
  const [loading, setLoading] = useState(false);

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
      await api.post('/calamity', formData);
      toast.success('Calamity report submitted successfully! Officers will review it soon.');
      setFormData({
        type: 'flood',
        location: { address: '', ward: '', coordinates: { lat: '', lng: '' } },
        description: '',
        affectedArea: '',
        estimatedDamage: '',
        cropType: ''
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatedPage>
      <div className="container" style={{ maxWidth: '800px', padding: '40px 20px' }}>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 style={{ textAlign: 'center', marginBottom: '10px' }}>⛈️ Report Calamity</h1>
          <p style={{ textAlign: 'center', color: '#666', marginBottom: '30px' }}>
            Report natural disasters, crop loss, or emergency situations
          </p>
        </motion.div>

        <motion.form
          className="card"
          onSubmit={handleSubmit}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="form-group">
            <label>Calamity Type *</label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="form-select"
              required
            >
              <option value="flood">Flood</option>
              <option value="drought">Drought</option>
              <option value="crop_loss">Crop Loss</option>
              <option value="storm">Storm</option>
              <option value="landslide">Landslide</option>
              <option value="fire">Fire</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Location Address *</label>
            <input
              type="text"
              name="location.address"
              value={formData.location.address}
              onChange={handleChange}
              className="form-input"
              placeholder="Enter detailed address"
              required
            />
          </div>

          <div className="form-group">
            <label>Ward *</label>
            <input
              type="text"
              name="location.ward"
              value={formData.location.ward}
              onChange={handleChange}
              className="form-input"
              placeholder="Ward number or name"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div className="form-group">
              <label>Latitude</label>
              <input
                type="number"
                step="any"
                name="location.coordinates.lat"
                value={formData.location.coordinates.lat}
                onChange={handleChange}
                className="form-input"
                placeholder="e.g., 10.8505"
              />
            </div>

            <div className="form-group">
              <label>Longitude</label>
              <input
                type="number"
                step="any"
                name="location.coordinates.lng"
                value={formData.location.coordinates.lng}
                onChange={handleChange}
                className="form-input"
                placeholder="e.g., 76.2711"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="form-textarea"
              rows="5"
              placeholder="Describe the situation in detail..."
              required
            />
          </div>

          {formData.type === 'crop_loss' && (
            <div className="form-group">
              <label>Crop Type</label>
              <input
                type="text"
                name="cropType"
                value={formData.cropType}
                onChange={handleChange}
                className="form-input"
                placeholder="e.g., Rice, Rubber, Coconut"
              />
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div className="form-group">
              <label>Affected Area (acres/hectares)</label>
              <input
                type="text"
                name="affectedArea"
                value={formData.affectedArea}
                onChange={handleChange}
                className="form-input"
                placeholder="e.g., 5 acres"
              />
            </div>

            <div className="form-group">
              <label>Estimated Damage (₹)</label>
              <input
                type="number"
                name="estimatedDamage"
                value={formData.estimatedDamage}
                onChange={handleChange}
                className="form-input"
                placeholder="e.g., 50000"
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
            {loading ? 'Submitting...' : 'Submit Report'}
          </motion.button>
        </motion.form>

        <motion.div
          className="card"
          style={{ marginTop: '30px', background: '#e7f3ff' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <h3 style={{ marginTop: 0 }}>ℹ️ Important Information</h3>
          <ul style={{ lineHeight: '1.8', color: '#555' }}>
            <li>Reports are reviewed by officers within 24 hours</li>
            <li>AI will generate a summary of your report</li>
            <li>You will receive notifications about status updates</li>
            <li>Relief assistance will be provided based on verification</li>
            <li>For emergencies, call: <strong>1077</strong></li>
          </ul>
        </motion.div>
      </div>
    </AnimatedPage>
  );
};

export default CalamityReport;
