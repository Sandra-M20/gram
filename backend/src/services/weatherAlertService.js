import cron from 'node-cron';
import axios from 'axios';
import User from '../models/User.js';
import WeatherAlert from '../models/WeatherAlert.js';
import { sendSMS } from './notificationService.js';

// Weather API configuration (using OpenWeatherMap as example)
const WEATHER_API_KEY = process.env.WEATHER_API_KEY;
const WEATHER_API_URL = 'https://api.openweathermap.org/data/2.5';
const KERALA_COORDS = { lat: 10.8505, lon: 76.2711 }; // Trivandrum coordinates

// Safety guidelines for different weather conditions
const SAFETY_GUIDELINES = {
  'Heavy Rain': {
    prevention: [
      'Stay indoors and avoid unnecessary travel',
      'Keep emergency supplies ready (food, water, medicines)',
      'Charge all electronic devices',
      'Keep important documents in waterproof bags',
      'Clear drainage systems around your home'
    ],
    during: [
      'Do not venture into flooded areas',
      'Stay away from electrical poles and wires',
      'Keep children and pets indoors',
      'Monitor weather updates regularly',
      'Have emergency contact numbers ready'
    ],
    after: [
      'Check for structural damage before entering buildings',
      'Avoid contaminated water',
      'Report any damages to authorities',
      'Help neighbors if safe to do so'
    ]
  },
  'Thunderstorm': {
    prevention: [
      'Unplug electrical appliances',
      'Avoid using landline phones',
      'Stay away from windows',
      'Secure outdoor objects',
      'Postpone outdoor activities'
    ],
    during: [
      'Stay indoors in a safe room',
      'Avoid contact with water and metal objects',
      'Do not use electrical equipment',
      'If outdoors, seek shelter immediately',
      'Crouch low if caught in open area'
    ],
    after: [
      'Wait 30 minutes after last thunder before going outside',
      'Check for fire hazards',
      'Report downed power lines',
      'Inspect property for damage'
    ]
  },
  'Cyclone': {
    prevention: [
      'Stock up on essential supplies for at least 3 days',
      'Secure your home - board windows, secure doors',
      'Trim trees and secure loose objects',
      'Know your evacuation route',
      'Keep vehicle fueled'
    ],
    during: [
      'Stay indoors in strongest part of building',
      'Stay away from windows and doors',
      'Listen to emergency broadcasts',
      'Do not go outside even if it seems calm (eye of storm)',
      'Keep emergency kit accessible'
    ],
    after: [
      'Wait for official all-clear before venturing out',
      'Avoid floodwaters and damaged areas',
      'Report injuries and damages',
      'Help others if it is safe',
      'Beware of snakes and insects'
    ]
  },
  'Flood': {
    prevention: [
      'Move to higher ground if in flood-prone area',
      'Elevate electrical appliances',
      'Turn off utilities if instructed',
      'Prepare evacuation kit',
      'Know evacuation routes'
    ],
    during: [
      'Never walk through moving water',
      'Do not drive through flooded areas',
      'Move to higher floors',
      'Avoid contact with floodwater',
      'Call for help if trapped'
    ],
    after: [
      'Return home only when authorities say it is safe',
      'Avoid floodwater - may be contaminated',
      'Document damage for insurance',
      'Clean and disinfect everything',
      'Watch for animals and snakes'
    ]
  },
  'Heat Wave': {
    prevention: [
      'Stay hydrated - drink plenty of water',
      'Avoid going out during peak hours (11 AM - 4 PM)',
      'Wear light-colored, loose clothing',
      'Use sunscreen and hat',
      'Keep home cool'
    ],
    during: [
      'Stay in shade or air-conditioned spaces',
      'Take cool showers',
      'Avoid strenuous activities',
      'Check on elderly and children',
      'Never leave anyone in parked vehicles'
    ],
    after: [
      'Continue hydration',
      'Watch for heat exhaustion symptoms',
      'Rest adequately',
      'Gradually return to normal activities'
    ]
  }
};

// Fetch weather forecast from API
export const fetchWeatherForecast = async () => {
  try {
    const response = await axios.get(`${WEATHER_API_URL}/forecast`, {
      params: {
        lat: KERALA_COORDS.lat,
        lon: KERALA_COORDS.lon,
        appid: WEATHER_API_KEY,
        units: 'metric'
      }
    });

    return response.data;
  } catch (error) {
    console.error('Weather API error:', error.message);
    return null;
  }
};

// Analyze weather data for potential alerts
export const analyzeWeatherForAlerts = (forecastData) => {
  const alerts = [];
  
  if (!forecastData || !forecastData.list) return alerts;

  forecastData.list.forEach((forecast, index) => {
    const date = new Date(forecast.dt * 1000);
    const daysFromNow = Math.floor((date - new Date()) / (1000 * 60 * 60 * 24));
    
    // Check for heavy rain
    if (forecast.rain && forecast.rain['3h'] > 50) {
      alerts.push({
        type: 'Heavy Rain',
        severity: 'high',
        date: date,
        daysFromNow: daysFromNow,
        description: `Heavy rainfall expected (${forecast.rain['3h']}mm)`,
        temperature: forecast.main.temp,
        humidity: forecast.main.humidity,
        windSpeed: forecast.wind.speed
      });
    }

    // Check for thunderstorm
    if (forecast.weather[0].main === 'Thunderstorm') {
      alerts.push({
        type: 'Thunderstorm',
        severity: 'high',
        date: date,
        daysFromNow: daysFromNow,
        description: 'Thunderstorm expected',
        temperature: forecast.main.temp,
        humidity: forecast.main.humidity,
        windSpeed: forecast.wind.speed
      });
    }

    // Check for extreme wind (potential cyclone)
    if (forecast.wind.speed > 60) {
      alerts.push({
        type: 'Cyclone',
        severity: 'critical',
        date: date,
        daysFromNow: daysFromNow,
        description: `Very high wind speeds (${forecast.wind.speed} km/h)`,
        temperature: forecast.main.temp,
        humidity: forecast.main.humidity,
        windSpeed: forecast.wind.speed
      });
    }

    // Check for heat wave
    if (forecast.main.temp > 38) {
      alerts.push({
        type: 'Heat Wave',
        severity: 'medium',
        date: date,
        daysFromNow: daysFromNow,
        description: `Very high temperature (${forecast.main.temp}°C)`,
        temperature: forecast.main.temp,
        humidity: forecast.main.humidity,
        windSpeed: forecast.wind.speed
      });
    }
  });

  return alerts;
};

// Create SMS message based on days before event
export const createAlertMessage = (alert, daysBeforeEvent) => {
  const guidelines = SAFETY_GUIDELINES[alert.type] || SAFETY_GUIDELINES['Heavy Rain'];
  let message = '';

  if (daysBeforeEvent === 3) {
    message = `🚨 GramConnect Weather Alert (3 Days)\n\n`;
    message += `${alert.type} expected on ${alert.date.toLocaleDateString()}\n\n`;
    message += `PREPARE NOW:\n`;
    guidelines.prevention.slice(0, 3).forEach((tip, i) => {
      message += `${i + 1}. ${tip}\n`;
    });
  } else if (daysBeforeEvent === 2) {
    message = `⚠️ GramConnect Weather Alert (2 Days)\n\n`;
    message += `${alert.type} expected on ${alert.date.toLocaleDateString()}\n`;
    message += `Temp: ${alert.temperature}°C | Wind: ${alert.windSpeed}km/h\n\n`;
    message += `FINAL PREPARATIONS:\n`;
    guidelines.prevention.slice(3, 5).forEach((tip, i) => {
      message += `${i + 1}. ${tip}\n`;
    });
  } else if (daysBeforeEvent === 1) {
    message = `🔴 GramConnect Weather Alert (Tomorrow)\n\n`;
    message += `${alert.type} expected TOMORROW\n`;
    message += `${alert.description}\n\n`;
    message += `LAST MINUTE CHECKS:\n`;
    guidelines.during.slice(0, 3).forEach((tip, i) => {
      message += `${i + 1}. ${tip}\n`;
    });
  } else if (daysBeforeEvent === 0) {
    message = `🚨 GramConnect URGENT Alert (TODAY)\n\n`;
    message += `${alert.type} EXPECTED TODAY\n`;
    message += `${alert.description}\n\n`;
    message += `SAFETY MEASURES:\n`;
    guidelines.during.forEach((tip, i) => {
      message += `${i + 1}. ${tip}\n`;
    });
    message += `\nEmergency: 108 | Police: 100`;
  }

  return message;
};

// Send weather alerts to all users
export const sendWeatherAlertsToUsers = async (alerts) => {
  try {
    // Get all citizens with phone numbers
    const users = await User.find({ 
      role: 'citizen', 
      phone: { $exists: true, $ne: '' } 
    });

    console.log(`Sending weather alerts to ${users.length} users`);

    for (const alert of alerts) {
      // Send alerts for 3 days before, 2 days before, 1 day before, and same day
      const daysToAlert = [3, 2, 1, 0];
      
      for (const daysBefore of daysToAlert) {
        if (alert.daysFromNow === daysBefore) {
          const message = createAlertMessage(alert, daysBefore);
          
          // Save alert to database
          await WeatherAlert.create({
            type: alert.type,
            severity: alert.severity,
            date: alert.date,
            daysBeforeEvent: daysBefore,
            description: alert.description,
            message: message,
            sentAt: new Date()
          });

          // Send SMS to all users
          for (const user of users) {
            await sendSMS(user.phone, message);
            
            // Add small delay to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 100));
          }

          console.log(`Sent ${daysBefore}-day alert for ${alert.type} to ${users.length} users`);
        }
      }
    }

    return { success: true, alertsSent: alerts.length, userCount: users.length };
  } catch (error) {
    console.error('Send weather alerts error:', error);
    return { success: false, error: error.message };
  }
};

// Main function to check weather and send alerts
export const checkAndSendWeatherAlerts = async () => {
  try {
    console.log('Checking weather for alerts...');
    
    // Fetch weather forecast
    const forecastData = await fetchWeatherForecast();
    if (!forecastData) {
      console.log('Could not fetch weather data');
      return;
    }

    // Analyze for potential alerts
    const alerts = analyzeWeatherForAlerts(forecastData);
    
    if (alerts.length === 0) {
      console.log('No weather alerts detected');
      return;
    }

    console.log(`Found ${alerts.length} weather alerts`);

    // Send alerts to users
    const result = await sendWeatherAlertsToUsers(alerts);
    console.log('Weather alert result:', result);

    return result;
  } catch (error) {
    console.error('Check weather alerts error:', error);
  }
};

// Schedule weather checks (runs every 6 hours)
export const scheduleWeatherAlerts = () => {
  // Run every 6 hours: 6 AM, 12 PM, 6 PM, 12 AM
  cron.schedule('0 */6 * * *', async () => {
    console.log('Running scheduled weather alert check...');
    await checkAndSendWeatherAlerts();
  });

  console.log('Weather alert scheduler started (runs every 6 hours)');
};

// Manual trigger for testing
export const triggerWeatherAlertCheck = async () => {
  return await checkAndSendWeatherAlerts();
};
