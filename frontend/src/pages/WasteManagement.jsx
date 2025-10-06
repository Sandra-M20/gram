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
  const [formData, setFormData] = useState({
    address: '',
    ward: '',
    date: ''
  });
  const [showForm, setShowForm] = useState(false);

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
      await api.post('/waste/pickups', formData);
      toast.success('Waste pickup scheduled successfully!');
      setFormData({ address: '', ward: '', date: '' });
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
      missed: 'danger'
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
          className={`tab ${activeTab === 'bins' ? 'active' : ''}`}
          onClick={() => setActiveTab('bins')}
        >
          Waste Bins Map
        </button>
      </div>

      {activeTab === 'pickups' && (
        <>
          <div className="flex-between mb-3">
            <h2>Scheduled Pickups</h2>
            <button className="btn primary" onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : '+ Schedule Pickup'}
            </button>
          </div>

          {showForm && (
            <div className="card mb-3">
              <h3 className="card-header">Schedule Waste Pickup</h3>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Pickup Address *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter your address"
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
                  <label className="form-label">Preferred Date *</label>
                  <input
                    type="date"
                    className="form-input"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <button type="submit" className="btn primary">
                  Schedule Pickup
                </button>
              </form>
            </div>
          )}

          <div className="grid">
            {pickups.length === 0 ? (
              <div className="card text-center">
                <p>No pickups scheduled</p>
              </div>
            ) : (
              pickups.map((pickup) => (
                <div key={pickup._id} className="card">
                  <div className="flex-between mb-2">
                    <h3 style={{ color: 'var(--primary-blue)' }}>Waste Pickup</h3>
                    <span className={`badge ${getStatusBadge(pickup.status)}`}>
                      {pickup.status}
                    </span>
                  </div>
                  <div className="mb-2">
                    <strong>Address:</strong> {pickup.address}
                  </div>
                  <div className="mb-2">
                    <strong>Date:</strong> {new Date(pickup.date).toLocaleDateString()}
                  </div>
                  {pickup.ward && (
                    <div>
                      <span className="badge secondary">📍 {pickup.ward}</span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </>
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
                  {bin.ward && <div className="badge secondary mt-1">📍 {bin.ward}</div>}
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
