import { useState, useEffect, useContext, lazy, Suspense } from 'react';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { io } from 'socket.io-client';
import axios from 'axios';
import Lottie from 'lottie-react';
import { useAuth } from '../context/AuthContext';
import WeatherHeatmap from '../components/WeatherHeatmap';
import WeatherIssueReport from '../components/WeatherIssueReport';
import weatherSounds from '../utils/weatherSounds';
import { getWeatherAnimation, alertAnimations } from '../utils/weatherAnimations';
import 'leaflet/dist/leaflet.css';
import './WeatherAlerts.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const WeatherAlerts = () => {
  const { user } = useAuth();
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [insights, setInsights] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState('Palakkad');
  const [ward, setWard] = useState('');
  const [heatmapQuery, setHeatmapQuery] = useState('');
  const [mapCenter, setMapCenter] = useState([10.7867, 76.6548]);
  const [showAlertForm, setShowAlertForm] = useState(false);
  const [socket, setSocket] = useState(null);
  const [showAnimation, setShowAnimation] = useState(false);
  const [animationAlert, setAnimationAlert] = useState(null);
  const [newAlert, setNewAlert] = useState({
    title: '',
    description: '',
    category: 'Heavy Rainfall',
    severity: 'medium',
    location: 'Palakkad',
    ward: '',
    validTill: ''
  });
  const [heatmapData, setHeatmapData] = useState([]);
  const [weatherIssues, setWeatherIssues] = useState([]);
  const [showIssueForm, setShowIssueForm] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);

  // Socket.IO connection
  useEffect(() => {
    const newSocket = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Connected to weather alerts socket');
    });

    newSocket.on('weather_alert', (alert) => {
      toast.warning(`🚨 New Weather Alert: ${alert.title}`, {
        autoClose: 10000,
        position: 'top-center'
      });
      
      // Show notification animation
      showAlertAnimation(alert);
      
      // Refresh alerts
      fetchAlerts();
    });

    return () => newSocket.close();
  }, []);

  // Fetch all data on mount
  useEffect(() => {
    fetchAllData();
  }, [location, ward]);

  // Debounce heatmap search (only when map is visible)
  useEffect(() => {
    const t = setTimeout(() => {
      if (showHeatmap) fetchHeatmapData();
    }, 300);
    return () => clearTimeout(t);
  }, [heatmapQuery, showHeatmap]);

  // Auto center map when district changes (Kerala districts)
  useEffect(() => {
    const centers = {
      Thiruvananthapuram: [8.5241, 76.9366],
      Kollam: [8.8932, 76.6141],
      Pathanamthitta: [9.2648, 76.7870],
      Alappuzha: [9.4981, 76.3388],
      Kottayam: [9.5916, 76.5222],
      Idukki: [9.8497, 76.9629],
      Ernakulam: [10.0850, 76.2711],
      Thrissur: [10.5276, 76.2144],
      Palakkad: [10.7867, 76.6548],
      Malappuram: [11.0730, 76.0740],
      Kozhikode: [11.2588, 75.7804],
      Wayanad: [11.6854, 76.1320],
      Kannur: [11.8745, 75.3704],
      Kasaragod: [12.5000, 74.9896]
    };
    if (centers[location]) setMapCenter(centers[location]);
  }, [location]);

  // Refresh ward data when district changes
  useEffect(() => {
    fetchHeatmapData();
  }, [location]);

  // Ensure heatmap data exists when user opens the map
  useEffect(() => {
    if (showHeatmap && heatmapData.length === 0) {
      fetchHeatmapData();
    }
  }, [showHeatmap]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchWeather(),
        fetchForecast(),
        fetchAlerts(),
        fetchInsights(),
        fetchHistory(),
        fetchWeatherIssues()
      ]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWeather = async () => {
    try {
      const response = await axios.get(`${API_URL}/weather/live?location=${location}`, { timeout: 10000 });
      setWeather(response.data.data);
    } catch (error) {
      console.error('Error fetching weather:', error);
      toast.error('Failed to fetch weather data');
    }
  };

  const fetchForecast = async () => {
    try {
      const response = await axios.get(`${API_URL}/weather/forecast?location=${location}`, { timeout: 10000 });
      setForecast(response.data.data);
    } catch (error) {
      console.error('Error fetching forecast:', error);
    }
  };

  const fetchAlerts = async () => {
    try {
      const params = new URLSearchParams();
      if (ward) params.append('ward', ward);
      const response = await axios.get(`${API_URL}/weather/alerts?${params}`, { timeout: 10000 });
      setAlerts(response.data.data);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  };

  const fetchInsights = async () => {
    try {
      const params = new URLSearchParams({ location });
      if (ward) params.append('ward', ward);
      const response = await axios.get(`${API_URL}/weather/insights?${params}`, { timeout: 10000 });
      setInsights(response.data.data);
    } catch (error) {
      console.error('Error fetching insights:', error);
    }
  };

  const fetchHistory = async () => {
    try {
      const params = new URLSearchParams({ location, period: '7days' });
      if (ward) params.append('ward', ward);
      const response = await axios.get(`${API_URL}/weather/history?${params}`, { timeout: 10000 });
      setHistory(response.data.data);
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  };

  const fetchHeatmapData = async () => {
    try {
      const params = new URLSearchParams({ location });
      if (heatmapQuery) params.append('q', heatmapQuery);
      const response = await axios.get(`${API_URL}/weather/heatmap?${params.toString()}`, { timeout: 10000 });
      setHeatmapData(response.data.data);
    } catch (error) {
      console.error('Error fetching heatmap:', error);
    }
  };

  const fetchWeatherIssues = async () => {
    try {
      const params = new URLSearchParams();
      if (ward) params.append('ward', ward);
      const response = await axios.get(`${API_URL}/weather/issues?${params}`, { timeout: 10000 });
      setWeatherIssues(response.data.data);
    } catch (error) {
      console.error('Error fetching issues:', error);
    }
  };

  const toggleSound = () => {
    const newState = !soundEnabled;
    setSoundEnabled(newState);
    
    if (newState) {
      weatherSounds.playRain();
      toast.info('🌧️ Rainfall sound enabled');
    } else {
      weatherSounds.stopRain();
      toast.info('🔇 Sound disabled');
    }
  };

  // Play thunder on severe alerts
  useEffect(() => {
    if (alerts.some(alert => alert.severity === 'severe')) {
      weatherSounds.playThunder();
    }
  }, [alerts]);

  const showAlertAnimation = (alert) => {
    setAnimationAlert(alert);
    setShowAnimation(true);
    setTimeout(() => setShowAnimation(false), 5000);
  };

  const handleCreateAlert = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/weather/alerts`,
        newAlert,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      toast.success('Weather alert created and broadcast successfully!');
      setShowAlertForm(false);
      setNewAlert({
        title: '',
        description: '',
        category: 'Heavy Rainfall',
        severity: 'medium',
        location: 'Palakkad',
        ward: '',
        validTill: ''
      });
      fetchAlerts();
    } catch (error) {
      console.error('Error creating alert:', error);
      toast.error(error.response?.data?.message || 'Failed to create alert');
    }
  };

  const getSeverityColor = (severity) => {
    const colors = {
      low: '#10b981',
      medium: '#f59e0b',
      high: '#f97316',
      severe: '#ef4444'
    };
    return colors[severity] || '#6b7280';
  };

  const getSeverityBadge = (severity) => {
    const badges = {
      severe: 'danger',
      high: 'danger',
      medium: 'warning',
      low: 'success'
    };
    return badges[severity] || 'secondary';
  };

  const getWeatherIcon = (condition) => {
    const icons = {
      'Clear': '☀️',
      'Clouds': '☁️',
      'Rain': '🌧️',
      'Drizzle': '🌦️',
      'Thunderstorm': '⛈️',
      'Snow': '❄️',
      'Mist': '🌫️',
      'Haze': '🌫️',
      'Fog': '🌫️'
    };
    return icons[condition] || '🌤️';
  };

  const getCategoryIcon = (category) => {
    const icons = {
      'Heavy Rainfall': '🌧️',
      'Cyclone Warning': '🌀',
      'Flood Alert': '🌊',
      'Heatwave': '🌡️',
      'Public Advisory': '📢',
      'Thunderstorm': '⛈️',
      'Other': '⚠️'
    };
    return icons[category] || '⚠️';
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const prepareChartData = () => {
    if (!history || history.length === 0) return [];
    
    return history.slice(0, 24).reverse().map(h => ({
      time: new Date(h.recordedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      temperature: h.temperature,
      humidity: h.humidity,
      rainfall: h.rainfall
    }));
  };

  if (loading) {
    return (
      <div className="page-container">
        <div style={{ textAlign: 'center', padding: '4rem' }}>
          <div className="spinner"></div>
          <p style={{ marginTop: '1rem' }}>Loading weather data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container weather-page">
      {/* Alert Animation */}
      <AnimatePresence>
        {showAnimation && animationAlert && (
          <motion.div
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            className="alert-flyover"
            style={{ background: getSeverityColor(animationAlert.severity) }}
          >
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
              {animationAlert.severity === 'severe' ? '⚡' : '🌧️'}
            </div>
            <h3 style={{ margin: '0 0 0.5rem 0' }}>{animationAlert.title}</h3>
            <p style={{ margin: 0, opacity: 0.9 }}>{animationAlert.description}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="page-header" style={{ background: 'transparent' }}>
        <div className="flex-between" style={{ alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              🌦️ Weather Alerts & Monitoring
            </h1>
            <p>Real-time weather updates and disaster alerts for Kerala</p>
          </div>
          
          <div className="action-buttons">
            <button
              className={`btn ${soundEnabled ? 'btn-sound-on' : 'btn-sound-off'}`}
              onClick={toggleSound}
            >
              {soundEnabled ? '🔊 Sound On' : '🔇 Sound Off'}
            </button>
            
            {user && (
              <button
                className="btn btn-primary"
                onClick={() => setShowIssueForm(true)}
              >
                📢 Report Issue
              </button>
            )}
            
            {(user?.role === 'admin' || user?.role === 'officer') && (
              <button
                className="btn btn-primary"
                onClick={() => setShowAlertForm(!showAlertForm)}
              >
                {showAlertForm ? '✕ Cancel' : '📢 Broadcast Alert'}
              </button>
            )}
          </div>
        </div>

        {/* Location Selector */}
        <div className="location-controls">
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="input select-district"
          >
            <option value="Thiruvananthapuram">Thiruvananthapuram</option>
            <option value="Kollam">Kollam</option>
            <option value="Pathanamthitta">Pathanamthitta</option>
            <option value="Alappuzha">Alappuzha</option>
            <option value="Kottayam">Kottayam</option>
            <option value="Idukki">Idukki</option>
            <option value="Ernakulam">Ernakulam</option>
            <option value="Thrissur">Thrissur</option>
            <option value="Palakkad">Palakkad</option>
            <option value="Malappuram">Malappuram</option>
            <option value="Kozhikode">Kozhikode</option>
            <option value="Wayanad">Wayanad</option>
            <option value="Kannur">Kannur</option>
            <option value="Kasaragod">Kasaragod</option>
          </select>
          
          <input
            type="text"
            placeholder="Ward (optional)"
            value={ward}
            onChange={(e) => setWard(e.target.value)}
            className="input input-ward"
          />
        </div>
      </div>

      {/* Alert Form (Admin/Officer) */}
      {showAlertForm && (user?.role === 'admin' || user?.role === 'officer') && (
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 40 }}
          className="card alert-drawer"
        >
          <div className="flex-between" style={{ alignItems: 'center' }}>
            <h3 className="card-header" style={{ margin: 0 }}>🚨 Issue New Weather Alert</h3>
            <button className="btn btn-secondary" onClick={() => setShowAlertForm(false)}>✕</button>
          </div>
          <form onSubmit={handleCreateAlert}>
            <div className="grid grid-2" style={{ gap: '1rem' }}>
              <div>
                <label className="label">Title *</label>
                <input
                  type="text"
                  className="input"
                  value={newAlert.title}
                  onChange={(e) => setNewAlert({ ...newAlert, title: e.target.value })}
                  required
                />
              </div>
              
              <div>
                <label className="label">Category *</label>
                <select
                  className="input"
                  value={newAlert.category}
                  onChange={(e) => setNewAlert({ ...newAlert, category: e.target.value })}
                  required
                >
                  <option value="Heavy Rainfall">Heavy Rainfall</option>
                  <option value="Cyclone Warning">Cyclone Warning</option>
                  <option value="Flood Alert">Flood Alert</option>
                  <option value="Heatwave">Heatwave</option>
                  <option value="Public Advisory">Public Advisory</option>
                  <option value="Thunderstorm">Thunderstorm</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="label">Severity *</label>
                <select
                  className="input"
                  value={newAlert.severity}
                  onChange={(e) => setNewAlert({ ...newAlert, severity: e.target.value })}
                  required
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="severe">Severe</option>
                </select>
              </div>

              <div>
                <label className="label">Valid Till *</label>
                <input
                  type="datetime-local"
                  className="input"
                  value={newAlert.validTill}
                  onChange={(e) => setNewAlert({ ...newAlert, validTill: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="label">Location *</label>
                <input
                  type="text"
                  className="input"
                  value={newAlert.location}
                  onChange={(e) => setNewAlert({ ...newAlert, location: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="label">Ward (optional)</label>
                <input
                  type="text"
                  className="input"
                  value={newAlert.ward}
                  onChange={(e) => setNewAlert({ ...newAlert, ward: e.target.value })}
                />
              </div>
            </div>

            <div style={{ marginTop: '1rem' }}>
              <label className="label">Description *</label>
              <textarea
                className="input"
                rows="4"
                value={newAlert.description}
                onChange={(e) => setNewAlert({ ...newAlert, description: e.target.value })}
                required
              />
            </div>

            <div className="flex" style={{ gap: '1rem', marginTop: '1.5rem' }}>
              <button type="submit" className="btn btn-primary">
                📢 Issue Alert & Broadcast
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowAlertForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Live Weather Card */}
      {weather && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card mb-3 live-card"
        >
          <div className="flex-between">
            <div>
              <h2 style={{ fontSize: '3rem', marginBottom: '0.5rem', fontWeight: '700' }}>
                {weather.temperature}°C
              </h2>
              <p style={{ fontSize: '1.3rem', opacity: 0.95, marginBottom: '0.5rem' }}>
                {weather.description}
              </p>
              <p style={{ opacity: 0.85, fontSize: '1rem' }}>
                📍 {weather.location}
              </p>
            </div>
            <div style={{ fontSize: '6rem' }}>
              {getWeatherIcon(weather.condition)}
            </div>
          </div>

          <div className="grid grid-4 mt-3" style={{ gap: '1rem' }}>
            {[
              { label: 'Feels Like', value: `${weather.feelsLike}°C`, icon: '🌡️' },
              { label: 'Humidity', value: `${weather.humidity}%`, icon: '💧' },
              { label: 'Wind Speed', value: `${weather.windSpeed} m/s`, icon: '💨' },
              { label: 'Rain Chance', value: `${weather.rainfallChance}%`, icon: '☔' }
            ].map((item, idx) => (
              <div key={idx} className="stat">
                <div style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{item.icon}</div>
                <div style={{ opacity: 0.9, fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                  {item.label}
                </div>
                <div style={{ fontSize: '1.3rem', fontWeight: '600' }}>{item.value}</div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* AI Insights */}
      {insights && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card mb-3"
          style={{ background: 'white' }}
        >
          <h3 className="card-header">🧠 AI Weather Insights</h3>
          
          <div
            style={{
              background: `linear-gradient(135deg, ${getSeverityColor(insights.riskLevel)}15 0%, ${getSeverityColor(insights.riskLevel)}05 100%)`,
              padding: '1.5rem',
              borderRadius: '12px',
              marginBottom: '1.5rem',
              border: `2px solid ${getSeverityColor(insights.riskLevel)}30`
            }}
          >
            <div className="flex-between" style={{ marginBottom: '1rem' }}>
              <h4 style={{ margin: 0 }}>Risk Assessment</h4>
              <span
                className={`badge ${getSeverityBadge(insights.riskLevel)}`}
                style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}
              >
                {insights.riskLevel.toUpperCase()}
              </span>
            </div>
            <p style={{ fontSize: '1.05rem', lineHeight: '1.6', margin: 0 }}>
              {insights.summary}
            </p>
          </div>

          {insights.trends && insights.trends.length > 0 && (
            <div style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ marginBottom: '1rem' }}>📊 Trends</h4>
              <div className="grid grid-2" style={{ gap: '0.75rem' }}>
                {insights.trends.map((trend, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: '#f3f4f6',
                      padding: '0.75rem 1rem',
                      borderRadius: '8px',
                      fontSize: '0.95rem'
                    }}
                  >
                    • {trend}
                  </div>
                ))}
              </div>
            </div>
          )}

          {insights.recommendations && insights.recommendations.length > 0 && (
            <div>
              <h4 style={{ marginBottom: '1rem' }}>💡 Safety Recommendations</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {insights.recommendations.map((rec, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: '#fef3c7',
                      padding: '1rem',
                      borderRadius: '8px',
                      borderLeft: '4px solid #f59e0b'
                    }}
                  >
                    {rec}
                  </div>
                ))}
              </div>
            </div>
          )}
          {/* Ward-wise details list */}
          {heatmapData.length > 0 && (
            <div className="mt-2">
              <div className="flex-between" style={{ marginBottom: '0.5rem' }}>
                <strong>Wards in {location}</strong>
                <span style={{ color: '#6b7280' }}>{heatmapData.length} results</span>
              </div>
              <div className="grid" style={{ gap: '0.75rem' }}>
                {heatmapData.map((w, idx) => {
                  const status = w.rainfall > 80 ? 'Severe' : w.rainfall > 60 ? 'High' : w.rainfall > 40 ? 'Medium' : w.rainfall > 20 ? 'Low' : 'Normal';
                  const badge = status === 'Severe' ? 'danger' : status === 'High' ? 'danger' : status === 'Medium' ? 'warning' : 'success';
                  return (
                    <div key={`${w.ward}-${idx}`} className="card ward-card">
                      <div className="flex-between">
                        <div style={{ fontWeight: 600 }}>Ward {w.ward} • {w.name}</div>
                        <span className={`badge ${badge}`}>{status}</span>
                      </div>
                      <div style={{ marginTop: '0.5rem', color: '#374151' }}>
                        🌧️ Rainfall: {w.rainfall.toFixed(1)} mm
                      </div>
                      <div className="flex" style={{ gap: '0.5rem', marginTop: '0.5rem' }}>
                        <button className="btn btn-sm outline" onClick={() => setWard(w.ward)}>Filter by this ward</button>
                        <button className="btn btn-sm" onClick={() => setMapCenter([w.lat, w.lng])}>Center on map</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Active Alerts */}
      <h2 className="mb-2" style={{ fontSize: '1.8rem', fontWeight: '600' }}>
        🚨 Active Weather Alerts
      </h2>
      
      {alerts.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem', background: 'white' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
          <h3>No Active Alerts</h3>
          <p style={{ color: '#6b7280' }}>All clear! No weather alerts for your area.</p>
        </div>
      ) : (
        <div className="grid" style={{ gap: '1rem' }}>
          {alerts.map((alert) => (
            <motion.div
              key={alert._id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="card"
              style={{
                background: 'white',
                borderLeft: `6px solid ${getSeverityColor(alert.severity)}`,
                animation: alert.severity === 'severe' ? 'pulse 2s infinite' : 'none'
              }}
            >
              <div className="flex-between mb-2">
                <div className="flex" style={{ gap: '0.75rem', alignItems: 'center' }}>
                  <span style={{ fontSize: '2rem' }}>{getCategoryIcon(alert.category)}</span>
                  <div>
                    <h3 style={{ fontSize: '1.3rem', margin: 0, marginBottom: '0.25rem' }}>
                      {alert.title}
                    </h3>
                    <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                      {alert.category}
                    </span>
                  </div>
                </div>
                <span
                  className={`badge ${getSeverityBadge(alert.severity)}`}
                  style={{ fontSize: '0.9rem' }}
                >
                  {alert.severity.toUpperCase()}
                </span>
              </div>

              <p style={{ fontSize: '1.05rem', lineHeight: '1.6', marginBottom: '1rem' }}>
                {alert.description}
              </p>

              <div
                style={{
                  background: '#f9fafb',
                  padding: '1rem',
                  borderRadius: '8px',
                  fontSize: '0.9rem'
                }}
              >
                <div className="grid grid-2" style={{ gap: '0.75rem' }}>
                  <div>
                    <strong>📍 Location:</strong> {alert.location}
                    {alert.ward && `, Ward ${alert.ward}`}
                  </div>
                  <div>
                    <strong>⏰ Valid Till:</strong> {formatDate(alert.validTill)}
                  </div>
                  <div>
                    <strong>👤 Issued By:</strong> {alert.issuedBy?.name || 'Admin'}
                  </div>
                  <div>
                    <strong>📅 Issued:</strong> {formatDate(alert.createdAt)}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Weather History Chart */}
      {history.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card mt-3"
          style={{ background: 'white' }}
        >
          <h3 className="card-header">📈 Weather Trends (Last 24 Hours)</h3>
          
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={prepareChartData()}>
              <defs>
                <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorHumidity" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey="temperature"
                stroke="#f97316"
                fillOpacity={1}
                fill="url(#colorTemp)"
                name="Temperature (°C)"
              />
              <Area
                type="monotone"
                dataKey="humidity"
                stroke="#3b82f6"
                fillOpacity={1}
                fill="url(#colorHumidity)"
                name="Humidity (%)"
              />
            </AreaChart>
          </ResponsiveContainer>

          {history[0]?.rainfall > 0 && (
            <div style={{ marginTop: '2rem' }}>
              <h4 style={{ marginBottom: '1rem' }}>🌧️ Rainfall Data</h4>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={prepareChartData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="rainfall" fill="#10b981" name="Rainfall (mm)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </motion.div>
      )}

      {/* 5-Day Forecast */}
      {forecast.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card mt-3"
          style={{ background: 'white' }}
        >
          <h3 className="card-header">📅 5-Day Forecast</h3>
          <div className="grid grid-5" style={{ gap: '1rem' }}>
            {forecast.slice(0, 5).map((day, idx) => (
              <div
                key={idx}
                style={{
                  background: '#f9fafb',
                  padding: '1.5rem',
                  borderRadius: '12px',
                  textAlign: 'center'
                }}
              >
                <div style={{ fontWeight: '600', marginBottom: '0.5rem', color: '#374151' }}>
                  {new Date(day.date).toLocaleDateString('en-IN', { weekday: 'short' })}
                </div>
                <div style={{ fontSize: '3rem', margin: '0.75rem 0' }}>
                  {getWeatherIcon(day.condition)}
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1f2937', marginBottom: '0.5rem' }}>
                  {day.temperature}°C
                </div>
                <div style={{ fontSize: '0.9rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                  {day.description}
                </div>
                <div style={{ fontSize: '0.85rem', color: '#3b82f6' }}>
                  💧 {day.rainfallChance}%
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Ward-Level Rainfall Heatmap */}
      {heatmapData.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card mt-3"
          style={{ background: 'white' }}
        >
          <div className="flex-between heatmap-header mb-2">
            <h3 style={{ margin: 0 }}>🗺️ Ward-Level Rainfall Intensity</h3>
            <button
              className="btn btn-secondary"
              onClick={() => setShowHeatmap(!showHeatmap)}
            >
              {showHeatmap ? 'Hide Map' : 'Show Map'}
            </button>
            <input
              type="text"
              placeholder="Search ward (e.g., 5 or Ward 5)"
              value={heatmapQuery}
              onChange={(e) => setHeatmapQuery(e.target.value)}
              className="input"
              style={{ maxWidth: '220px' }}
            />
          </div>
          
          {showHeatmap && (
            <div>
              <WeatherHeatmap heatmapData={heatmapData} center={mapCenter} />
              <div className="heatmap-legend">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div className="legend-box" style={{ background: '#10b981' }}></div>
                  <span style={{ fontSize: '0.9rem' }}>0-20mm</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div className="legend-box" style={{ background: '#3b82f6' }}></div>
                  <span style={{ fontSize: '0.9rem' }}>20-40mm</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div className="legend-box" style={{ background: '#f59e0b' }}></div>
                  <span style={{ fontSize: '0.9rem' }}>40-60mm</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div className="legend-box" style={{ background: '#f97316' }}></div>
                  <span style={{ fontSize: '0.9rem' }}>60-80mm</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div className="legend-box" style={{ background: '#ef4444' }}></div>
                  <span style={{ fontSize: '0.9rem' }}>&gt;80mm</span>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Citizen Reported Weather Issues */}
      {weatherIssues.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card mt-3"
          style={{ background: 'white' }}
        >
          <h3 className="mb-2">📋 Reported Weather Issues</h3>
          <div className="grid" style={{ gap: '1rem' }}>
            {weatherIssues.slice(0, 5).map((issue) => (
              <div
                key={issue._id}
                style={{
                  background: '#f9fafb',
                  padding: '1rem',
                  borderRadius: '8px',
                  borderLeft: `4px solid ${
                    issue.severity === 'critical' ? '#ef4444' :
                    issue.severity === 'high' ? '#f97316' :
                    issue.severity === 'medium' ? '#f59e0b' : '#10b981'
                  }`
                }}
              >
                <div className="flex-between mb-1">
                  <h4 style={{ margin: 0, fontSize: '1.1rem' }}>{issue.title}</h4>
                  <span
                    className={`badge ${
                      issue.status === 'resolved' ? 'success' :
                      issue.status === 'in_progress' ? 'warning' : 'secondary'
                    }`}
                    style={{ fontSize: '0.8rem' }}
                  >
                    {issue.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
                <p style={{ fontSize: '0.95rem', color: '#4b5563', margin: '0.5rem 0' }}>
                  {issue.description}
                </p>
                <div style={{ fontSize: '0.85rem', color: '#6b7280', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <span>📍 {issue.location}</span>
                  <span>🏷️ {issue.issueType}</span>
                  {issue.affectedPeople > 0 && <span>👥 {issue.affectedPeople} affected</span>}
                  <span>🕒 {new Date(issue.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Emergency Guidelines */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card mt-3"
        style={{ background: '#fef3c7' }}
      >
        <h3 className="mb-2" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          📢 Emergency Guidelines
        </h3>
        <div className="grid grid-2" style={{ gap: '1rem' }}>
          <ul style={{ paddingLeft: '1.5rem', lineHeight: '1.8', margin: 0 }}>
            <li>Stay indoors during heavy rainfall and thunderstorms</li>
            <li>Avoid traveling to flood-prone areas</li>
            <li>Keep emergency contact numbers handy</li>
            <li>Store adequate food, water, and medical supplies</li>
          </ul>
          <ul style={{ paddingLeft: '1.5rem', lineHeight: '1.8', margin: 0 }}>
            <li>Follow official weather updates and warnings</li>
            <li>Charge electronic devices and keep power banks ready</li>
            <li>Report emergencies to local authorities immediately</li>
            <li>Help elderly and vulnerable neighbors</li>
          </ul>
        </div>
      </motion.div>

      {/* Weather Issue Report Modal */}
      {showIssueForm && (
        <WeatherIssueReport
          onClose={() => setShowIssueForm(false)}
          onSuccess={(issue) => {
            setWeatherIssues([issue, ...weatherIssues]);
            toast.success('Issue reported successfully!');
          }}
        />
      )}

      {/* CSS for pulse animation */}
      <style>{`
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
          50% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
        }
        
        .spinner {
          border: 4px solid #f3f4f6;
          border-top: 4px solid #667eea;
          border-radius: 50%;
          width: 50px;
          height: 50px;
          animation: spin 1s linear infinite;
          margin: 0 auto;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default WeatherAlerts;
