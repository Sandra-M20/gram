import { GoogleGenerativeAI } from '@google/generative-ai';
import OpenAI from 'openai';
import { getWeatherHistory, generateWeatherAnalytics } from './weatherService.js';

// Initialize Gemini AI
let genAI = null;
if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

// Initialize OpenAI
let openai = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });
}

/**
 * Generate AI-powered weather insights
 */
export const generateWeatherInsights = async (location, ward) => {
  try {
    // Get weather history and analytics
    const [history, analytics] = await Promise.all([
      getWeatherHistory(location, ward, 7),
      generateWeatherAnalytics(location, 7)
    ]);

    if (!analytics || history.length === 0) {
      return {
        summary: 'Insufficient weather data available for analysis.',
        recommendations: [],
        riskLevel: 'low',
        trends: []
      };
    }

    // Generate insights using AI (prefer OpenAI, fallback to Gemini)
    if (openai) {
      return await generateOpenAIInsights(location, ward, history, analytics);
    } else if (genAI) {
      return await generateAIInsights(location, ward, history, analytics);
    } else {
      // Fallback to rule-based insights
      return generateRuleBasedInsights(location, ward, analytics);
    }
  } catch (error) {
    console.error('Error generating insights:', error);
    throw new Error('Failed to generate weather insights');
  }
};

/**
 * Generate AI insights using OpenAI
 */
const generateOpenAIInsights = async (location, ward, history, analytics) => {
  try {
    const prompt = `You are a weather analyst for Kerala, India. Analyze the following weather data and provide insights in both English and Malayalam.

Location: ${location}${ward ? `, Ward: ${ward}` : ''}
Period: Last 7 days

Weather Analytics:
- Average Temperature: ${analytics.avgTemperature}°C
- Temperature Range: ${analytics.minTemperature}°C to ${analytics.maxTemperature}°C
- Average Humidity: ${analytics.avgHumidity}%
- Total Rainfall: ${analytics.totalRainfall}mm
- Rainy Days: ${analytics.rainyDays} out of 7
- Average Wind Speed: ${analytics.avgWindSpeed} m/s
- Dominant Condition: ${analytics.dominantCondition}

Recent Trends:
${history.slice(0, 10).map(h => `${new Date(h.recordedAt).toLocaleDateString()}: ${h.temperature}°C, ${h.condition}, Rainfall: ${h.rainfall}mm`).join('\n')}

Provide a JSON response with the following structure:
{
  "summary": "Brief summary in English and Malayalam (use both languages)",
  "riskLevel": "low/medium/high/severe",
  "trends": ["trend1", "trend2", "trend3"],
  "recommendations": ["recommendation1 (English / Malayalam)", "recommendation2", "recommendation3"],
  "forecast": "Short forecast for next 3 days in English and Malayalam"
}

Focus on:
1. Rainfall patterns and flood risk
2. Temperature trends
3. Safety recommendations for citizens
4. Agricultural impact (if relevant)
5. Travel advisories`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a weather analyst specializing in Kerala, India. Provide bilingual insights in English and Malayalam. Always respond with valid JSON.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
      max_tokens: 1000
    });

    const insights = JSON.parse(completion.choices[0].message.content);
    return {
      ...insights,
      analytics,
      generatedAt: new Date(),
      aiProvider: 'openai'
    };
  } catch (error) {
    console.error('OpenAI generation error:', error);
    // Fallback to Gemini or rule-based
    if (genAI) {
      return await generateAIInsights(location, ward, history, analytics);
    }
    return generateRuleBasedInsights(location, ward, analytics);
  }
};

/**
 * Generate AI insights using Gemini
 */
const generateAIInsights = async (location, ward, history, analytics) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const prompt = `
You are a weather analyst for Kerala, India. Analyze the following weather data and provide insights in both English and Malayalam.

Location: ${location}${ward ? `, Ward: ${ward}` : ''}
Period: Last 7 days

Weather Analytics:
- Average Temperature: ${analytics.avgTemperature}°C
- Temperature Range: ${analytics.minTemperature}°C to ${analytics.maxTemperature}°C
- Average Humidity: ${analytics.avgHumidity}%
- Total Rainfall: ${analytics.totalRainfall}mm
- Rainy Days: ${analytics.rainyDays} out of 7
- Average Wind Speed: ${analytics.avgWindSpeed} m/s
- Dominant Condition: ${analytics.dominantCondition}

Recent Trends:
${history.slice(0, 10).map(h => `${new Date(h.recordedAt).toLocaleDateString()}: ${h.temperature}°C, ${h.condition}, Rainfall: ${h.rainfall}mm`).join('\n')}

Provide a JSON response with the following structure:
{
  "summary": "Brief summary in English and Malayalam (use both languages)",
  "riskLevel": "low/medium/high/severe",
  "trends": ["trend1", "trend2", "trend3"],
  "recommendations": ["recommendation1", "recommendation2", "recommendation3"],
  "forecast": "Short forecast for next 3 days"
}

Focus on:
1. Rainfall patterns and flood risk
2. Temperature trends
3. Safety recommendations for citizens
4. Agricultural impact (if relevant)
5. Travel advisories
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Parse JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const insights = JSON.parse(jsonMatch[0]);
      return {
        ...insights,
        analytics,
        generatedAt: new Date()
      };
    }

    // Fallback if JSON parsing fails
    return generateRuleBasedInsights(location, ward, analytics);
  } catch (error) {
    console.error('AI generation error:', error);
    return generateRuleBasedInsights(location, ward, analytics);
  }
};

/**
 * Generate rule-based insights (fallback)
 */
const generateRuleBasedInsights = (location, ward, analytics) => {
  const insights = {
    summary: '',
    riskLevel: 'low',
    trends: [],
    recommendations: [],
    forecast: '',
    analytics,
    generatedAt: new Date()
  };

  // Determine risk level
  if (analytics.totalRainfall > 100 || analytics.rainyDays >= 5) {
    insights.riskLevel = 'high';
  } else if (analytics.totalRainfall > 50 || analytics.rainyDays >= 3) {
    insights.riskLevel = 'medium';
  } else if (analytics.avgTemperature > 35) {
    insights.riskLevel = 'medium';
  }

  // Generate summary
  if (analytics.totalRainfall > 100) {
    insights.summary = `Heavy rainfall recorded in ${location} with ${analytics.totalRainfall}mm over ${analytics.rainyDays} days. കഴിഞ്ഞ ആഴ്ചയിൽ ${location} ൽ കനത്ത മഴ രേഖപ്പെടുത്തി.`;
  } else if (analytics.avgTemperature > 35) {
    insights.summary = `High temperatures observed in ${location} with average of ${analytics.avgTemperature}°C. ${location} ൽ ഉയർന്ന താപനില രേഖപ്പെടുത്തി.`;
  } else {
    insights.summary = `Weather conditions in ${location} have been ${analytics.dominantCondition.toLowerCase()} with moderate rainfall. ${location} ൽ കാലാവസ്ഥ ${analytics.dominantCondition === 'Clear' ? 'തെളിഞ്ഞതാണ്' : 'മിതമായ മഴയോടെയാണ്'}.`;
  }

  // Generate trends
  if (analytics.rainyDays >= 3) {
    insights.trends.push('Consistent rainfall pattern observed');
    insights.trends.push('Soil moisture levels likely high');
  }
  if (analytics.avgHumidity > 80) {
    insights.trends.push('High humidity levels throughout the week');
  }
  if (analytics.avgTemperature > 32) {
    insights.trends.push('Above-average temperatures recorded');
  }

  // Generate recommendations
  if (insights.riskLevel === 'high') {
    insights.recommendations = [
      'Avoid travel to low-lying areas / താഴ്ന്ന പ്രദേശങ്ങളിലേക്കുള്ള യാത്ര ഒഴിവാക്കുക',
      'Keep emergency numbers ready / അടിയന്തര നമ്പറുകൾ സൂക്ഷിക്കുക',
      'Monitor weather updates regularly / കാലാവസ്ഥാ അപ്ഡേറ്റുകൾ പതിവായി പരിശോധിക്കുക',
      'Store essential supplies / അവശ്യ സാധനങ്ങൾ സൂക്ഷിക്കുക'
    ];
  } else if (insights.riskLevel === 'medium') {
    insights.recommendations = [
      'Stay alert for weather changes / കാലാവസ്ഥാ മാറ്റങ്ങൾക്കായി ജാഗ്രത പാലിക്കുക',
      'Carry umbrella and rain gear / കുട കൊണ്ടുപോകുക',
      'Check road conditions before travel / യാത്രയ്ക്ക് മുമ്പ് റോഡ് സ്ഥിതി പരിശോധിക്കുക'
    ];
  } else {
    insights.recommendations = [
      'Normal precautions advised / സാധാരണ മുൻകരുതലുകൾ',
      'Stay hydrated in warm weather / ചൂടുള്ള കാലാവസ്ഥയിൽ വെള്ളം കുടിക്കുക',
      'Monitor local weather updates / പ്രാദേശിക കാലാവസ്ഥാ അപ്ഡേറ്റുകൾ പരിശോധിക്കുക'
    ];
  }

  // Generate forecast
  if (analytics.rainyDays >= 4) {
    insights.forecast = 'Continued rainfall expected in the next 3 days. അടുത്ത 3 ദിവസങ്ങളിൽ മഴ തുടരും.';
  } else if (analytics.dominantCondition === 'Clear') {
    insights.forecast = 'Clear weather expected to continue. തെളിഞ്ഞ കാലാവസ്ഥ തുടരും.';
  } else {
    insights.forecast = 'Variable weather conditions expected. മാറിമാറി വരുന്ന കാലാവസ്ഥ പ്രതീക്ഷിക്കുന്നു.';
  }

  return insights;
};

/**
 * Generate ward-specific risk assessment
 */
export const generateWardRiskAssessment = async (ward) => {
  try {
    const analytics = await generateWeatherAnalytics(null, 7);
    
    const riskFactors = {
      flooding: 0,
      heatwave: 0,
      storm: 0
    };

    if (analytics) {
      // Calculate risk scores
      if (analytics.totalRainfall > 100) riskFactors.flooding = 80;
      else if (analytics.totalRainfall > 50) riskFactors.flooding = 50;
      else if (analytics.totalRainfall > 20) riskFactors.flooding = 30;

      if (analytics.avgTemperature > 38) riskFactors.heatwave = 80;
      else if (analytics.avgTemperature > 35) riskFactors.heatwave = 60;
      else if (analytics.avgTemperature > 32) riskFactors.heatwave = 40;

      if (analytics.avgWindSpeed > 15) riskFactors.storm = 70;
      else if (analytics.avgWindSpeed > 10) riskFactors.storm = 50;
      else if (analytics.avgWindSpeed > 7) riskFactors.storm = 30;
    }

    const overallRisk = Math.max(...Object.values(riskFactors));
    let riskLevel = 'low';
    if (overallRisk >= 70) riskLevel = 'severe';
    else if (overallRisk >= 50) riskLevel = 'high';
    else if (overallRisk >= 30) riskLevel = 'medium';

    return {
      ward,
      riskLevel,
      riskFactors,
      overallRisk,
      message: getRiskMessage(riskLevel, riskFactors)
    };
  } catch (error) {
    console.error('Risk assessment error:', error);
    throw new Error('Failed to generate risk assessment');
  }
};

/**
 * Get risk message based on level and factors
 */
const getRiskMessage = (level, factors) => {
  const messages = [];
  
  if (factors.flooding >= 50) {
    messages.push('High risk of flooding in low-lying areas');
  }
  if (factors.heatwave >= 50) {
    messages.push('Heatwave conditions expected');
  }
  if (factors.storm >= 50) {
    messages.push('Strong winds and storm conditions possible');
  }

  if (messages.length === 0) {
    return 'Weather conditions are normal. Stay informed.';
  }

  return messages.join('. ') + '.';
};
