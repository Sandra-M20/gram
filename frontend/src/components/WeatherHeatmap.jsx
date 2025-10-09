import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Circle, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Heatmap component using circles with varying colors
const WeatherHeatmap = ({ heatmapData, center = [10.7867, 76.6548] }) => {
  const getColorByRainfall = (rainfall) => {
    if (rainfall > 80) return '#ef4444'; // Severe - Red
    if (rainfall > 60) return '#f97316'; // High - Orange
    if (rainfall > 40) return '#f59e0b'; // Medium - Yellow
    if (rainfall > 20) return '#3b82f6'; // Low - Blue
    return '#10b981'; // Very Low - Green
  };

  const getRadiusByRainfall = (rainfall) => {
    return 300 + (rainfall * 5); // Base 300m + rainfall factor
  };

  if (!heatmapData || heatmapData.length === 0) {
    return (
      <div style={{ 
        height: '400px', 
        background: '#f3f4f6', 
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <p>No heatmap data available</p>
      </div>
    );
  }

  return (
    <MapContainer
      center={center}
      zoom={13}
      style={{ height: '400px', borderRadius: '12px', zIndex: 1 }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {heatmapData.map((ward, idx) => (
        <Circle
          key={idx}
          center={[ward.lat, ward.lng]}
          radius={getRadiusByRainfall(ward.rainfall)}
          pathOptions={{
            color: getColorByRainfall(ward.rainfall),
            fillColor: getColorByRainfall(ward.rainfall),
            fillOpacity: 0.4,
            weight: 2
          }}
        >
          <Popup>
            <div style={{ padding: '0.5rem' }}>
              <h4 style={{ margin: '0 0 0.5rem 0' }}>{ward.name}</h4>
              <p style={{ margin: '0.25rem 0' }}>
                <strong>Rainfall:</strong> {ward.rainfall.toFixed(1)}mm
              </p>
              <p style={{ margin: '0.25rem 0' }}>
                <strong>Status:</strong>{' '}
                <span style={{ 
                  color: getColorByRainfall(ward.rainfall),
                  fontWeight: 'bold'
                }}>
                  {ward.rainfall > 80 ? 'Severe' : 
                   ward.rainfall > 60 ? 'High' :
                   ward.rainfall > 40 ? 'Medium' :
                   ward.rainfall > 20 ? 'Low' : 'Normal'}
                </span>
              </p>
            </div>
          </Popup>
        </Circle>
      ))}
    </MapContainer>
  );
};

export default WeatherHeatmap;
