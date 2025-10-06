import { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';

const OfficerWaste = () => {
  const [pickups, setPickups] = useState([]);
  const [bins, setBins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pickups');
  const [binFormData, setBinFormData] = useState({
    location: '',
    ward: '',
    lat: '',
    lng: '',
    fillLevel: 0
  });
  const [showBinForm, setShowBinForm] = useState(false);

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

  const updatePickupStatus = async (id, status) => {
    try {
      await api.put(`/waste/pickups/${id}`, { status });
      toast.success('Pickup status updated');
      fetchData();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleAddBin = async (e) => {
    e.preventDefault();
    try {
      await api.post('/waste/bins', {
        ...binFormData,
        lat: binFormData.lat ? parseFloat(binFormData.lat) : undefined,
        lng: binFormData.lng ? parseFloat(binFormData.lng) : undefined,
        fillLevel: parseInt(binFormData.fillLevel)
      });
      toast.success('Waste bin added successfully');
      setBinFormData({ location: '', ward: '', lat: '', lng: '', fillLevel: 0 });
      setShowBinForm(false);
      fetchData();
    } catch (error) {
      toast.error('Failed to add bin');
    }
  };

  const deleteBin = async (id) => {
    if (!confirm('Are you sure you want to delete this bin?')) return;
    try {
      await api.delete(`/waste/bins/${id}`);
      toast.success('Bin deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete bin');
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
        <h1>♻️ Waste Management</h1>
        <p>Manage waste pickups and bin locations</p>
      </div>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'pickups' ? 'active' : ''}`}
          onClick={() => setActiveTab('pickups')}
        >
          Scheduled Pickups ({pickups.length})
        </button>
        <button
          className={`tab ${activeTab === 'bins' ? 'active' : ''}`}
          onClick={() => setActiveTab('bins')}
        >
          Waste Bins ({bins.length})
        </button>
      </div>

      {activeTab === 'pickups' && (
        <>
          <div className="grid grid-3 mb-3">
            <div className="card" style={{ borderLeft: '4px solid #0b5ed7' }}>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Scheduled</div>
              <div style={{ fontSize: '2rem', fontWeight: '700', color: '#0b5ed7' }}>
                {pickups.filter(p => p.status === 'scheduled').length}
              </div>
            </div>
            <div className="card" style={{ borderLeft: '4px solid #198754' }}>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Picked</div>
              <div style={{ fontSize: '2rem', fontWeight: '700', color: '#198754' }}>
                {pickups.filter(p => p.status === 'picked').length}
              </div>
            </div>
            <div className="card" style={{ borderLeft: '4px solid #dc3545' }}>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Missed</div>
              <div style={{ fontSize: '2rem', fontWeight: '700', color: '#dc3545' }}>
                {pickups.filter(p => p.status === 'missed').length}
              </div>
            </div>
          </div>

          <div className="grid">
            {pickups.map((pickup) => (
              <div key={pickup._id} className="card">
                <div className="flex-between mb-2">
                  <h3 style={{ color: 'var(--primary-blue)', margin: 0 }}>Waste Pickup</h3>
                  <span className={`badge ${
                    pickup.status === 'scheduled' ? 'primary' :
                    pickup.status === 'picked' ? 'success' : 'danger'
                  }`}>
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
                  <div className="mb-2">
                    <span className="badge secondary">📍 {pickup.ward}</span>
                  </div>
                )}

                <div style={{ 
                  fontSize: '0.85rem', 
                  color: 'var(--text-muted)', 
                  marginBottom: '1rem',
                  paddingTop: '0.75rem',
                  borderTop: '1px solid var(--border-color)'
                }}>
                  Citizen: <strong>{pickup.citizen?.name || 'Unknown'}</strong>
                </div>

                <div className="flex gap-1">
                  {pickup.status !== 'picked' && (
                    <button
                      className="btn btn-sm success"
                      onClick={() => updatePickupStatus(pickup._id, 'picked')}
                    >
                      Mark Picked
                    </button>
                  )}
                  {pickup.status !== 'missed' && (
                    <button
                      className="btn btn-sm danger"
                      onClick={() => updatePickupStatus(pickup._id, 'missed')}
                    >
                      Mark Missed
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {activeTab === 'bins' && (
        <>
          <div className="flex-between mb-3">
            <h2>Waste Bin Locations</h2>
            <button className="btn primary" onClick={() => setShowBinForm(!showBinForm)}>
              {showBinForm ? 'Cancel' : '+ Add Bin'}
            </button>
          </div>

          {showBinForm && (
            <div className="card mb-3">
              <h3 className="card-header">Add New Waste Bin</h3>
              <form onSubmit={handleAddBin}>
                <div className="form-group">
                  <label className="form-label">Location *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g., Market Junction"
                    value={binFormData.location}
                    onChange={(e) => setBinFormData({ ...binFormData, location: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Ward</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g., Ward 1"
                    value={binFormData.ward}
                    onChange={(e) => setBinFormData({ ...binFormData, ward: e.target.value })}
                  />
                </div>

                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Latitude</label>
                    <input
                      type="number"
                      step="any"
                      className="form-input"
                      placeholder="10.8505"
                      value={binFormData.lat}
                      onChange={(e) => setBinFormData({ ...binFormData, lat: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Longitude</label>
                    <input
                      type="number"
                      step="any"
                      className="form-input"
                      placeholder="76.2711"
                      value={binFormData.lng}
                      onChange={(e) => setBinFormData({ ...binFormData, lng: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Fill Level (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="form-input"
                    value={binFormData.fillLevel}
                    onChange={(e) => setBinFormData({ ...binFormData, fillLevel: e.target.value })}
                  />
                </div>

                <button type="submit" className="btn primary">
                  Add Bin
                </button>
              </form>
            </div>
          )}

          <div className="grid grid-3">
            {bins.map((bin) => (
              <div key={bin._id} className="card">
                <h3 style={{ color: 'var(--primary-blue)', marginBottom: '0.75rem' }}>
                  {bin.location}
                </h3>
                {bin.ward && (
                  <div className="mb-2">
                    <span className="badge secondary">📍 {bin.ward}</span>
                  </div>
                )}
                <div className="mb-2">
                  <strong>Fill Level:</strong>{' '}
                  <span style={{ 
                    color: bin.fillLevel > 80 ? 'var(--danger)' : 
                           bin.fillLevel > 50 ? 'var(--warning)' : 'var(--success)',
                    fontWeight: '600'
                  }}>
                    {bin.fillLevel}%
                  </span>
                </div>
                {bin.lat && bin.lng && (
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                    📍 {bin.lat.toFixed(4)}, {bin.lng.toFixed(4)}
                  </div>
                )}
                <button
                  className="btn btn-sm danger w-full"
                  onClick={() => deleteBin(bin._id)}
                >
                  Delete Bin
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default OfficerWaste;
