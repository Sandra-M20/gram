import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const WeatherAlerts = () => {
  const [weather, setWeather] = useState(null);
  const [alerts, setAlerts] = useState([
    {
      id: 1,
      type: 'warning',
      title: 'Heavy Rainfall Expected',
      message: 'Heavy to very heavy rainfall expected in the next 24 hours. Stay alert.',
      date: new Date().toISOString(),
      severity: 'high'
    },
    {
      id: 2,
      type: 'info',
      title: 'Monsoon Update',
      message: 'Southwest monsoon is active over Kerala. Expect moderate rainfall.',
      date: new Date(Date.now() - 86400000).toISOString(),
      severity: 'medium'
    },
    {
      id: 3,
      type: 'success',
      title: 'Weather Improvement',
      message: 'Weather conditions improving. Clear skies expected by evening.',
      date: new Date(Date.now() - 172800000).toISOString(),
      severity: 'low'
    }
  ]);

  useEffect(() => {
    // Simulated weather data (in production, fetch from weather API)
    setWeather({
      location: 'Kerala, India',
      temperature: 28,
      condition: 'Partly Cloudy',
      humidity: 78,
      windSpeed: 12,
      rainfall: 5.2,
      forecast: [
        { day: 'Today', temp: 28, condition: 'Cloudy', rain: 60 },
        { day: 'Tomorrow', temp: 27, condition: 'Rainy', rain: 80 },
        { day: 'Wed', temp: 26, condition: 'Heavy Rain', rain: 90 },
        { day: 'Thu', temp: 27, condition: 'Rainy', rain: 70 },
        { day: 'Fri', temp: 29, condition: 'Partly Cloudy', rain: 40 }
      ]
    });
  }, []);

  const getSeverityBadge = (severity) => {
    const badges = {
      high: 'danger',
      medium: 'warning',
      low: 'success'
    };
    return badges[severity] || 'secondary';
  };

  const getWeatherIcon = (condition) => {
    const icons = {
      'Partly Cloudy': '⛅',
      'Cloudy': '☁️',
      'Rainy': '🌧️',
      'Heavy Rain': '⛈️',
      'Clear': '☀️',
      'Sunny': '☀️'
    };
    return icons[condition] || '🌤️';
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🌦️ Weather Alerts</h1>
        <p>Real-time weather updates and disaster alerts for your area</p>
      </div>

      {weather && (
        <div className="card mb-3" style={{ background: 'linear-gradient(135deg, var(--primary-blue) 0%, var(--primary-blue-dark) 100%)', color: 'white' }}>
          <div className="flex-between">
            <div>
              <h2 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
                {weather.temperature}°C
              </h2>
              <p style={{ fontSize: '1.2rem', opacity: 0.9 }}>{weather.condition}</p>
              <p style={{ opacity: 0.8 }}>📍 {weather.location}</p>
            </div>
            <div style={{ fontSize: '5rem' }}>
              {getWeatherIcon(weather.condition)}
            </div>
          </div>

          <div className="grid grid-3 mt-3" style={{ gap: '1rem' }}>
            <div style={{ background: 'rgba(255,255,255,0.15)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ opacity: 0.8, fontSize: '0.9rem' }}>Humidity</div>
              <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>{weather.humidity}%</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.15)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ opacity: 0.8, fontSize: '0.9rem' }}>Wind Speed</div>
              <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>{weather.windSpeed} km/h</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.15)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ opacity: 0.8, fontSize: '0.9rem' }}>Rainfall</div>
              <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>{weather.rainfall} mm</div>
            </div>
          </div>
        </div>
      )}

      <div className="card mb-3">
        <h3 className="card-header">5-Day Forecast</h3>
        <div className="grid grid-5">
          {weather?.forecast.map((day, idx) => (
            <div key={idx} className="text-center p-2" style={{ background: 'var(--bg-light)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontWeight: '600', marginBottom: '0.5rem' }}>{day.day}</div>
              <div style={{ fontSize: '2rem', margin: '0.5rem 0' }}>{getWeatherIcon(day.condition)}</div>
              <div style={{ fontSize: '1.2rem', fontWeight: '600', color: 'var(--primary-blue)' }}>{day.temp}°C</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                💧 {day.rain}%
              </div>
            </div>
          ))}
        </div>
      </div>

      <h2 className="mb-2">Active Alerts</h2>
      <div className="grid">
        {alerts.map((alert) => (
          <div key={alert.id} className={`alert ${getSeverityBadge(alert.severity)}`}>
            <div className="flex-between mb-2">
              <h3 style={{ fontSize: '1.2rem', margin: 0 }}>{alert.title}</h3>
              <span className={`badge ${getSeverityBadge(alert.severity)}`}>
                {alert.severity.toUpperCase()}
              </span>
            </div>
            <p style={{ marginBottom: '0.5rem' }}>{alert.message}</p>
            <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>
              {new Date(alert.date).toLocaleString()}
            </div>
          </div>
        ))}
      </div>

      <div className="card mt-3" style={{ background: 'var(--bg-light)' }}>
        <h3 className="mb-2">📢 Emergency Guidelines</h3>
        <ul style={{ paddingLeft: '1.5rem', lineHeight: '1.8' }}>
          <li>Stay indoors during heavy rainfall and thunderstorms</li>
          <li>Avoid traveling to flood-prone areas</li>
          <li>Keep emergency contact numbers handy</li>
          <li>Store adequate food, water, and medical supplies</li>
          <li>Follow official weather updates and warnings</li>
          <li>Report emergencies to local authorities immediately</li>
        </ul>
      </div>
    </div>
  );
};

export default WeatherAlerts;
