import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import api from '../utils/api';
import { toast } from 'react-toastify';
import 'leaflet/dist/leaflet.css';
import './ComplaintForm.css';

// Fix Leaflet default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const ComplaintForm = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'road',
    ward: '',
    location: { lat: null, lng: null, address: '' },
    priority: 'medium',
    email: ''
  });
  const [showForm, setShowForm] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [showMap, setShowMap] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [mapCenter, setMapCenter] = useState([9.2648, 76.5604]); // Kerala center
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const searchTimeoutRef = useRef(null);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const { data } = await api.get('/complaints');
      // Backend returns { success: true, data: [...] }
      const complaintsData = data.data || data;
      setComplaints(Array.isArray(complaintsData) ? complaintsData : []);
    } catch (error) {
      console.error('Failed to load complaints:', error);
      toast.error('Failed to load complaints');
      setComplaints([]);
    } finally {
      setLoading(false);
    }
  };

  // Auto-search as user types (debounced)
  const handleSearchInput = (value) => {
    setSearchQuery(value);
    
    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    // Clear results if input is empty
    if (!value.trim()) {
      setSearchResults([]);
      return;
    }
    
    // Search after 500ms of no typing
    searchTimeoutRef.current = setTimeout(() => {
      performSearch(value.trim());
    }, 500);
  };

  // Perform the actual search
  const performSearch = async (query) => {
    if (!query || query.length < 3) {
      return; // Need at least 3 characters
    }

    setSearching(true);
    
    try {
      console.log('🔍 Auto-searching for:', query);
      
      const url = `https://nominatim.openstreetmap.org/search?` + 
        `format=json` +
        `&q=${encodeURIComponent(query)}` +
        `&countrycodes=in` +
        `&limit=8` +
        `&addressdetails=1`;
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Found:', data.length, 'results');
      
      if (data && data.length > 0) {
        setSearchResults(data);
      } else {
        setSearchResults([]);
      }
    } catch (error) {
      console.error('❌ Search error:', error);
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  // Manual search button click
  const searchLocation = (e) => {
    if (e) e.preventDefault();
    
    const query = searchQuery.trim();
    if (!query) {
      toast.error('Please enter a location to search');
      return;
    }
    
    if (query.length < 3) {
      toast.error('Please enter at least 3 characters');
      return;
    }

    performSearch(query);
  };

  // Select a search result
  const selectSearchResult = (result) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    
    setFormData({
      ...formData,
      location: { lat, lng, address: result.display_name }
    });
    setMapCenter([lat, lng]);
    setSearchResults([]);
    setSearchQuery('');
    toast.success('Location selected!');
  };

  // Map component to handle clicks
  const LocationMarker = () => {
    useMapEvents({
      click(e) {
        setFormData({
          ...formData,
          location: { lat: e.latlng.lat, lng: e.latlng.lng, address: `${e.latlng.lat.toFixed(6)}, ${e.latlng.lng.toFixed(6)}` }
        });
        toast.success('Location selected on map!');
      },
    });
    return formData.location.lat ? <Marker position={[formData.location.lat, formData.location.lng]} /> : null;
  };

  // Handle photo selection from gallery
  const handlePhotoSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
      setShowMap(true); // Show map for manual location selection
      toast.info('Please select location on the map');
    }
  };

  // Handle live camera capture with auto location
  const handleCameraCapture = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
      
      // Get current location automatically
      setGettingLocation(true);
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setFormData({
              ...formData,
              location: {
                lat: position.coords.latitude,
                lng: position.coords.longitude,
                address: `${position.coords.latitude.toFixed(6)}, ${position.coords.longitude.toFixed(6)}`
              }
            });
            setGettingLocation(false);
            toast.success('Location tagged automatically!');
          },
          (error) => {
            setGettingLocation(false);
            toast.error('Could not get location. Please select manually.');
            setShowMap(true);
          }
        );
      } else {
        setGettingLocation(false);
        toast.error('Geolocation not supported');
        setShowMap(true);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const submitData = new FormData();
      submitData.append('title', formData.title);
      submitData.append('description', formData.description);
      submitData.append('category', formData.category);
      submitData.append('ward', formData.ward);
      submitData.append('priority', formData.priority);
      if (formData.email) {
        submitData.append('email', formData.email);
      }
      if (formData.location.lat) {
        submitData.append('location', JSON.stringify(formData.location));
      }
      if (photo) {
        submitData.append('photo', photo);
      }

      const response = await api.post('/complaints', submitData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      console.log('Complaint submitted:', response.data);
      
      // Show success message with ticket ID
      const ticketId = response.data.data?.complaintId || 'N/A';
      toast.success(`✅ Complaint filed successfully! Ticket ID: ${ticketId}`, {
        autoClose: 5000
      });
      
      // Reset form
      setFormData({ title: '', description: '', category: 'road', ward: '', location: { lat: null, lng: null, address: '' }, priority: 'medium', email: '' });
      setPhoto(null);
      setPhotoPreview(null);
      setShowMap(false);
      setShowForm(false);
      
      // Refresh complaints list
      await fetchComplaints();
    } catch (error) {
      console.error('Submit error:', error);
      const errorMsg = error.response?.data?.message || 'Failed to submit complaint';
      toast.error(errorMsg);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      'Pending': 'danger',
      'In Progress': 'warning',
      'Resolved': 'success',
      'Rejected': 'secondary',
      // Legacy support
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
                placeholder="e.g., Ward 5"
                value={formData.ward}
                onChange={(e) => setFormData({ ...formData, ward: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Priority</label>
              <select
                className="form-select"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                className="form-textarea"
                placeholder="Describe the issue in detail..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows="5"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">📧 Email (Optional)</label>
              <input
                type="email"
                className="form-input"
                placeholder="your.email@example.com (to receive email notifications)"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
              <small style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                💡 Provide your email to receive complaint updates via email
              </small>
            </div>

            {/* Photo Upload Section */}
            <div className="form-group">
              <label className="form-label">📷 Upload Photo (Optional)</label>
              <div className="photo-upload-section">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handlePhotoSelect}
                  style={{ display: 'none' }}
                />
                <input
                  type="file"
                  ref={cameraInputRef}
                  accept="image/*"
                  capture="environment"
                  onChange={handleCameraCapture}
                  style={{ display: 'none' }}
                />
                
                <div className="photo-buttons">
                  <button
                    type="button"
                    className="btn outline"
                    onClick={() => cameraInputRef.current.click()}
                    disabled={gettingLocation}
                  >
                    📸 Take Photo (Auto Location)
                  </button>
                  <button
                    type="button"
                    className="btn outline"
                    onClick={() => fileInputRef.current.click()}
                  >
                    🖼️ Upload from Gallery
                  </button>
                </div>

                {gettingLocation && (
                  <div className="location-status">
                    <div className="spinner-sm"></div>
                    <span>Getting your location...</span>
                  </div>
                )}

                {photoPreview && (
                  <div className="photo-preview">
                    <img src={photoPreview} alt="Preview" />
                    <button
                      type="button"
                      className="btn danger btn-sm"
                      onClick={() => {
                        setPhoto(null);
                        setPhotoPreview(null);
                        setShowMap(false);
                      }}
                    >
                      ✕ Remove
                    </button>
                  </div>
                )}

                {formData.location.lat && (
                  <div className="location-info">
                    <span className="badge success">
                      📍 Location: {formData.location.address}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Map for Manual Location Selection */}
            {showMap && (
              <div className="form-group">
                <label className="form-label">📍 Select Location on Map</label>
                
                {/* Location Search Box */}
                <div className="location-search">
                  <div className="search-input-group">
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Type to search... (e.g., Pathanamthitta)"
                      value={searchQuery}
                      onChange={(e) => handleSearchInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          searchLocation(e);
                        }
                      }}
                    />
                    {searching && (
                      <div className="search-spinner">
                        <div className="spinner-sm"></div>
                      </div>
                    )}
                  </div>
                  <p className="search-hint">💡 Start typing to see suggestions (min 3 characters)</p>

                  {/* Search Results */}
                  {searchResults.length > 0 && (
                    <div className="search-results">
                      {searchResults.map((result, index) => (
                        <div
                          key={index}
                          className="search-result-item"
                          onClick={() => selectSearchResult(result)}
                        >
                          <span className="result-icon">📍</span>
                          <span className="result-text">{result.display_name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="map-container">
                  <MapContainer
                    center={mapCenter}
                    zoom={13}
                    style={{ height: '400px', width: '100%', borderRadius: '8px' }}
                    key={mapCenter.join(',')} // Force re-render when center changes
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    />
                    <LocationMarker />
                  </MapContainer>
                  <p className="map-hint">🔍 Search for a place above or click on the map to select location</p>
                </div>
              </div>
            )}

            <button type="submit" className="btn primary btn-lg w-full">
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
