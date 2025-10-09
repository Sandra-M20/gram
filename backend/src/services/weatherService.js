import axios from 'axios';
import WeatherHistory from '../models/WeatherHistory.js';

// Cache for weather data (10 minutes TTL)
const weatherCache = new Map();
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

/**
 * Fetch live weather data from OpenWeatherMap API
 */
export const fetchLiveWeather = async (location) => {
  try {
    // Check cache first
    const cacheKey = location.toLowerCase();
    const cached = weatherCache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return cached.data;
    }

    // Fetch from API
    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (!apiKey) {
      throw new Error('OpenWeatherMap API key not configured');
    }

    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather`,
      {
        params: {
          q: `${location},IN`,
          appid: apiKey,
          units: 'metric'
        }
      }
    );

    const data = response.data;
    
    const weatherData = {
      location: data.name,
      temperature: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      humidity: data.main.humidity,
      pressure: data.main.pressure,
      windSpeed: data.wind.speed,
      windDirection: data.wind.deg,
      condition: data.weather[0].main,
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      rainfallChance: data.clouds?.all || 0,
      rainfall: data.rain?.['1h'] || 0,
      timestamp: Date.now()
    };

    // Cache the data
    weatherCache.set(cacheKey, { data: weatherData, timestamp: Date.now() });

    // Save to history (async, don't wait)
    saveToHistory(weatherData).catch(err => 
      console.error('Failed to save weather history:', err)
    );

    return weatherData;
  } catch (error) {
    console.error('Weather API error:', error.message);
    throw new Error('Failed to fetch weather data');
  }
};

/**
 * Fetch weather forecast (5-day)
 */
export const fetchWeatherForecast = async (location) => {
  try {
    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (!apiKey) {
      throw new Error('OpenWeatherMap API key not configured');
    }

    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/forecast`,
      {
        params: {
          q: `${location},IN`,
          appid: apiKey,
          units: 'metric',
          cnt: 40 // 5 days * 8 (3-hour intervals)
        }
      }
    );

    const forecasts = response.data.list.map(item => ({
      date: new Date(item.dt * 1000),
      temperature: Math.round(item.main.temp),
      feelsLike: Math.round(item.main.feels_like),
      humidity: item.main.humidity,
      windSpeed: item.wind.speed,
      condition: item.weather[0].main,
      description: item.weather[0].description,
      icon: item.weather[0].icon,
      rainfall: item.rain?.['3h'] || 0,
      rainfallChance: item.pop * 100 // Probability of precipitation
    }));

    return forecasts;
  } catch (error) {
    console.error('Forecast API error:', error.message);
    throw new Error('Failed to fetch weather forecast');
  }
};

/**
 * Save weather data to history
 */
const saveToHistory = async (weatherData) => {
  try {
    await WeatherHistory.create({
      location: weatherData.location,
      temperature: weatherData.temperature,
      feelsLike: weatherData.feelsLike,
      humidity: weatherData.humidity,
      windSpeed: weatherData.windSpeed,
      windDirection: weatherData.windDirection,
      pressure: weatherData.pressure,
      condition: weatherData.condition,
      description: weatherData.description,
      rainfall: weatherData.rainfall,
      rainfallChance: weatherData.rainfallChance,
      icon: weatherData.icon,
      recordedAt: new Date()
    });
  } catch (error) {
    console.error('Error saving weather history:', error);
  }
};

/**
 * Get weather history for a location
 */
export const getWeatherHistory = async (location, ward, days = 7) => {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const query = { recordedAt: { $gte: startDate } };
    
    if (ward) {
      query.ward = ward;
    } else if (location) {
      query.location = new RegExp(location, 'i');
    }

    const history = await WeatherHistory.find(query)
      .sort({ recordedAt: -1 })
      .limit(days * 24); // Hourly data for specified days

    return history;
  } catch (error) {
    console.error('Error fetching weather history:', error);
    throw new Error('Failed to fetch weather history');
  }
};

/**
 * Generate weather analytics
 */
export const generateWeatherAnalytics = async (location, days = 7) => {
  try {
    const history = await getWeatherHistory(location, null, days);

    if (history.length === 0) {
      return null;
    }

    const analytics = {
      avgTemperature: 0,
      maxTemperature: -Infinity,
      minTemperature: Infinity,
      avgHumidity: 0,
      totalRainfall: 0,
      rainyDays: 0,
      avgWindSpeed: 0,
      dominantCondition: null
    };

    const conditions = {};
    let rainyDaysSet = new Set();

    history.forEach(record => {
      analytics.avgTemperature += record.temperature;
      analytics.avgHumidity += record.humidity;
      analytics.avgWindSpeed += record.windSpeed;
      analytics.totalRainfall += record.rainfall || 0;
      
      analytics.maxTemperature = Math.max(analytics.maxTemperature, record.temperature);
      analytics.minTemperature = Math.min(analytics.minTemperature, record.temperature);

      if (record.rainfall > 0) {
        rainyDaysSet.add(record.recordedAt.toDateString());
      }

      conditions[record.condition] = (conditions[record.condition] || 0) + 1;
    });

    const count = history.length;
    analytics.avgTemperature = Math.round(analytics.avgTemperature / count);
    analytics.avgHumidity = Math.round(analytics.avgHumidity / count);
    analytics.avgWindSpeed = (analytics.avgWindSpeed / count).toFixed(1);
    analytics.rainyDays = rainyDaysSet.size;
    analytics.dominantCondition = Object.keys(conditions).reduce((a, b) => 
      conditions[a] > conditions[b] ? a : b
    );

    return analytics;
  } catch (error) {
    console.error('Error generating analytics:', error);
    throw new Error('Failed to generate weather analytics');
  }
};

/**
 * Clear expired cache entries
 */
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of weatherCache.entries()) {
    if (now - value.timestamp > CACHE_TTL) {
      weatherCache.delete(key);
    }
  }
}, CACHE_TTL);
