import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import api from '../utils/api';
import { toast } from 'react-toastify';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const WasteManagement = () => {
  const [pickups, setPickups] = useState([]);
  const [bins, setBins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pickups');
  const [showForm, setShowForm] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    ward: '',
    wasteType: 'Bulk Waste',
    quantity: '',
    description: '',
    preferredDate: '',
    preferredTime: 'Morning'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [pickupsRes, binsRes] = await Promise.all([
        api.get('/waste/pickups'),
        api.get('/waste/bins')
      ]);
      setPickups(pickupsRes.data);
      setBins(binsRes.data);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/waste/pickups', formData);
      toast.success(`Pickup request submitted! Request ID: ${data.requestId || data._id}`);
      
      setFormData({
        name: '',
        phone: '',
        address: '',
        ward: '',
        wasteType: 'Bulk Waste',
        quantity: '',
        description: '',
        preferredDate: '',
        preferredTime: 'Morning'
      });
      
      setShowForm(false);
      fetchData();
    } catch (error) {
      toast.error('Failed to schedule pickup');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      scheduled: 'primary',
      picked: 'success',
      in_progress: 'warning',
      cancelled: 'danger',
      completed: 'success'
    };
    return badges[status] || 'secondary';
  };

  const getWasteTypeIcon = (type) => {
    const icons = {
      'Bulk Waste': '🗑️',
      'Electronic Waste': '💻',
      'Construction Debris': '🏗️',
      'Hazardous Waste': '☢️',
      'Garden Waste': '🌿',
      'Medical Waste': '💉'
    };
    return icons[type] || '♻️';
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
        <h1>♻️ Waste Management</h1>
        <p>Schedule waste pickups and locate nearby waste bins</p>
      </div>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'pickups' ? 'active' : ''}`}
          onClick={() => setActiveTab('pickups')}
        >
          My Pickups
        </button>
        <button
          className={`tab ${activeTab === 'schedule' ? 'active' : ''}`}
          onClick={() => setActiveTab('schedule')}
        >
          Collection Schedule
        </button>
        <button
          className={`tab ${activeTab === 'bins' ? 'active' : ''}`}
          onClick={() => setActiveTab('bins')}
        >
          Waste Bins Map
        </button>
      </div>

      {activeTab === 'pickups' && (
        <>
          <div className="flex-between mb-3">
            <h2>Special Pickup Requests</h2>
            <button className="btn primary" onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : '+ Request Special Pickup'}
            </button>
          </div>

          {showForm && (
            <div className="card mb-3">
              <h3 className="card-header">Request Special Waste Pickup</h3>
              <form onSubmit={handleSubmit}>
                {/* Personal Details */}
                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Your Name *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Full name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Phone Number *</label>
                    <input
                      type="tel"
                      className="form-input"
                      placeholder="10-digit phone number"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Pickup Address *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Complete address with landmarks"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    required
                  />
                </div>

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

                {/* Waste Details */}
                <div className="form-group">
                  <label className="form-label">Waste Type *</label>
                  <select
                    className="form-select"
                    value={formData.wasteType}
                    onChange={(e) => setFormData({ ...formData, wasteType: e.target.value })}
                    required
                  >
                    <option value="Bulk Waste">🗑️ Bulk Waste (Furniture, Large Items)</option>
                    <option value="Electronic Waste">💻 Electronic Waste (E-Waste)</option>
                    <option value="Construction Debris">🏗️ Construction Debris</option>
                    <option value="Hazardous Waste">☢️ Hazardous Waste (Chemicals, Batteries)</option>
                    <option value="Garden Waste">🌿 Garden Waste (Leaves, Branches)</option>
                    <option value="Medical Waste">💉 Medical Waste</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Quantity (Approximate) *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g., 100 kg, 5 bags, 2 items"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description *</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Describe the waste items in detail..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows="4"
                    required
                  />
                </div>

                {/* Scheduling */}
                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Preferred Date *</label>
                    <input
                      type="date"
                      className="form-input"
                      value={formData.preferredDate}
                      onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                      required
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Preferred Time *</label>
                    <select
                      className="form-select"
                      value={formData.preferredTime}
                      onChange={(e) => setFormData({ ...formData, preferredTime: e.target.value })}
                      required
                    >
                      <option value="Morning">Morning (9 AM - 12 PM)</option>
                      <option value="Afternoon">Afternoon (12 PM - 3 PM)</option>
                      <option value="Evening">Evening (3 PM - 6 PM)</option>
                    </select>
                  </div>
                </div>

                <div className="alert info">
                  <strong>Note:</strong> Special pickup requests are subject to availability. 
                  You will be contacted for confirmation within 24 hours.
                </div>

                <button type="submit" className="btn primary btn-lg">
                  Submit Request
                </button>
              </form>
            </div>
          )}

          {/* Pickup Requests List */}
          <div className="grid">
            {pickups.length === 0 ? (
              <div className="card text-center">
                <p>No pickup requests yet</p>
              </div>
            ) : (
              pickups.map((pickup) => (
                <div key={pickup._id} className="card">
                  <div className="flex-between mb-2">
                    <h3 style={{ color: 'var(--primary-blue)' }}>
                      {getWasteTypeIcon(pickup.wasteType)} {pickup.wasteType || 'Waste Pickup'}
                    </h3>
                    <span className={`badge ${getStatusBadge(pickup.status)}`}>
                      {pickup.status}
                    </span>
                  </div>

                  {pickup.requestId && (
                    <div className="mb-2" style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--primary-blue)' }}>
                      Request ID: {pickup.requestId}
                    </div>
                  )}

                  {pickup.name && (
                    <div className="mb-2">
                      <strong>Name:</strong> {pickup.name}
                    </div>
                  )}

                  <div className="mb-2">
                    <strong>Address:</strong> {pickup.address}
                  </div>

                  {pickup.quantity && (
                    <div className="mb-2">
                      <strong>Quantity:</strong> {pickup.quantity}
                    </div>
                  )}

                  {pickup.description && (
                    <div className="mb-2">
                      <strong>Description:</strong> {pickup.description}
                    </div>
                  )}

                  <div className="mb-2">
                    <strong>Date:</strong> {new Date(pickup.date || pickup.preferredDate).toLocaleDateString()}
                    {pickup.preferredTime && ` - ${pickup.preferredTime}`}
                  </div>

                  {pickup.ward && (
                    <div>
                      <span className="badge secondary">📍 Ward {pickup.ward}</span>
                    </div>
                  )}

                  <div className="mt-2" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Requested on {new Date(pickup.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {activeTab === 'schedule' && (
        <div className="card">
          <h3 className="card-header">Regular Waste Collection Schedule</h3>
          
          <div className="grid grid-2 mt-3">
            <div className="card" style={{ background: 'var(--bg-light)' }}>
              <h4 style={{ color: 'var(--success)' }}>🗑️ General Waste</h4>
              <p className="mt-2"><strong>Collection Days:</strong> Monday, Wednesday, Friday</p>
              <p><strong>Time:</strong> 6:00 AM - 10:00 AM</p>
              <p><strong>Instructions:</strong> Keep waste in closed bins outside your gate</p>
            </div>

            <div className="card" style={{ background: 'var(--bg-light)' }}>
              <h4 style={{ color: 'var(--primary-blue)' }}>♻️ Recyclable Waste</h4>
              <p className="mt-2"><strong>Collection Days:</strong> Tuesday, Saturday</p>
              <p><strong>Time:</strong> 7:00 AM - 11:00 AM</p>
              <p><strong>Items:</strong> Paper, plastic, glass, metal</p>
            </div>

            <div className="card" style={{ background: 'var(--bg-light)' }}>
              <h4 style={{ color: 'var(--warning)' }}>🌿 Organic Waste</h4>
              <p className="mt-2"><strong>Collection Days:</strong> Daily</p>
              <p><strong>Time:</strong> 6:00 AM - 9:00 AM</p>
              <p><strong>Items:</strong> Food waste, garden waste</p>
            </div>

            <div className="card" style={{ background: 'var(--bg-light)' }}>
              <h4 style={{ color: 'var(--danger)' }}>💻 E-Waste</h4>
              <p className="mt-2"><strong>Collection Days:</strong> First Saturday of month</p>
              <p><strong>Time:</strong> 9:00 AM - 1:00 PM</p>
              <p><strong>Items:</strong> Electronics, batteries, bulbs</p>
            </div>
          </div>

          <div className="alert warning mt-3">
            <strong>Important:</strong> Please segregate waste before disposal. Mixed waste will not be collected.
          </div>
        </div>
      )}

      {activeTab === 'bins' && (
        <div className="card">
          <h3 className="card-header">Waste Bin Locations</h3>
          <div style={{ height: '500px', borderRadius: 'var(--radius)' }}>
            {bins.length > 0 && bins.some(b => b.lat && b.lng) ? (
              <MapContainer
                center={[bins[0].lat || 10.8505, bins[0].lng || 76.2711]}
                zoom={13}
                style={{ height: '100%', width: '100%', borderRadius: 'var(--radius)' }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                />
                {bins.map((bin) => (
                  bin.lat && bin.lng && (
                    <Marker key={bin._id} position={[bin.lat, bin.lng]}>
                      <Popup>
                        <strong>{bin.location}</strong>
                        <br />
                        {bin.ward && `Ward: ${bin.ward}`}
                        <br />
                        Fill Level: {bin.fillLevel}%
                      </Popup>
                    </Marker>
                  )
                ))}
              </MapContainer>
            ) : (
              <div className="flex-center" style={{ height: '100%' }}>
                <p style={{ color: 'var(--text-muted)' }}>No bin locations available</p>
              </div>
            )}
          </div>

          <div className="mt-3">
            <h4 className="mb-2">Bin List</h4>
            <div className="grid grid-3">
              {bins.map((bin) => (
                <div key={bin._id} className="card">
                  <strong>{bin.location}</strong>
                  {bin.ward && <div className="badge secondary mt-1">📍 Ward {bin.ward}</div>}
                  <div className="mt-2">
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      Fill Level: <strong style={{ color: bin.fillLevel > 80 ? 'var(--danger)' : 'var(--success)' }}>
                        {bin.fillLevel}%
                      </strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WasteManagement;
