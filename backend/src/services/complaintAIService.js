import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize AI clients
let openai = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });
}

let genAI = null;
if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

/**
 * AI-based complaint categorization
 */
export const categorizeComplaint = async (description) => {
  try {
    // Try OpenAI first
    if (openai) {
      return await categorizeWithOpenAI(description);
    }
    
    // Fallback to Gemini
    if (genAI) {
      return await categorizeWithGemini(description);
    }
    
    // Fallback to keyword-based categorization
    return categorizeWithKeywords(description);
  } catch (error) {
    console.error('AI categorization error:', error);
    return categorizeWithKeywords(description);
  }
};

/**
 * Categorize using OpenAI
 */
const categorizeWithOpenAI = async (description) => {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a complaint categorization AI for Kerala Panchayat services. Analyze complaints and categorize them accurately. Also detect urgency level.

Categories:
- waste: Garbage collection, waste management, cleanliness
- water: Water supply, drinking water, water quality
- electricity: Power outage, street lights, electrical issues
- road: Road damage, potholes, road maintenance
- public_works: Building issues, public infrastructure
- street_light: Street lighting problems
- drainage: Drainage blockage, sewage issues
- others: Everything else

Urgency levels:
- urgent: Dangerous, immediate threat, emergency keywords
- high: Serious issue, needs quick attention
- medium: Regular complaint
- low: Minor issue, can wait

Respond with JSON only: {"category": "...", "confidence": 0-100, "urgency": "...", "reasoning": "..."}`
        },
        {
          role: 'user',
          content: `Categorize this complaint: "${description}"`
        }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
      max_tokens: 200
    });

    const result = JSON.parse(completion.choices[0].message.content);
    return {
      category: result.category,
      confidence: result.confidence,
      urgency: result.urgency,
      reasoning: result.reasoning,
      aiProvider: 'openai'
    };
  } catch (error) {
    console.error('OpenAI categorization error:', error);
    throw error;
  }
};

/**
 * Categorize using Gemini
 */
const categorizeWithGemini = async (description) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const prompt = `You are a complaint categorization AI for Kerala Panchayat services.

Categories: waste, water, electricity, road, public_works, street_light, drainage, others
Urgency: urgent, high, medium, low

Analyze this complaint and respond with JSON only:
{"category": "...", "confidence": 0-100, "urgency": "...", "reasoning": "..."}

Complaint: "${description}"`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        category: parsed.category,
        confidence: parsed.confidence,
        urgency: parsed.urgency,
        reasoning: parsed.reasoning,
        aiProvider: 'gemini'
      };
    }

    throw new Error('Failed to parse Gemini response');
  } catch (error) {
    console.error('Gemini categorization error:', error);
    throw error;
  }
};

/**
 * Keyword-based categorization (fallback)
 */
const categorizeWithKeywords = (description) => {
  const text = description.toLowerCase();

  const keywords = {
    waste: ['garbage', 'trash', 'waste', 'dustbin', 'cleanliness', 'sanitation', 'sweeping', 'litter'],
    water: ['water', 'tap', 'supply', 'drinking', 'pipeline', 'leak', 'tank', 'bore'],
    electricity: ['power', 'electricity', 'current', 'outage', 'transformer', 'eb', 'kseb'],
    street_light: ['street light', 'lamp', 'lighting', 'bulb', 'pole light'],
    road: ['road', 'pothole', 'tar', 'asphalt', 'pavement', 'footpath'],
    drainage: ['drainage', 'sewage', 'drain', 'overflow', 'clog', 'block', 'manhole'],
    public_works: ['building', 'construction', 'wall', 'gate', 'park', 'playground']
  };

  const urgencyKeywords = {
    urgent: ['dangerous', 'emergency', 'urgent', 'immediate', 'critical', 'life-threatening', 'accident'],
    high: ['serious', 'severe', 'major', 'important', 'quickly', 'soon'],
    low: ['minor', 'small', 'little', 'eventually']
  };

  let bestCategory = 'others';
  let maxMatches = 0;
  let confidence = 30;

  // Find best matching category
  for (const [category, words] of Object.entries(keywords)) {
    const matches = words.filter(word => text.includes(word)).length;
    if (matches > maxMatches) {
      maxMatches = matches;
      bestCategory = category;
      confidence = Math.min(30 + (matches * 20), 85);
    }
  }

  // Detect urgency
  let urgency = 'medium';
  for (const [level, words] of Object.entries(urgencyKeywords)) {
    if (words.some(word => text.includes(word))) {
      urgency = level;
      break;
    }
  }

  return {
    category: bestCategory,
    confidence: confidence,
    urgency: urgency,
    reasoning: `Keyword-based detection (${maxMatches} matches)`,
    aiProvider: 'keywords'
  };
};

/**
 * Auto-suggest officer assignment based on category
 */
export const suggestOfficerAssignment = (category) => {
  const assignments = {
    waste: 'Sanitation Officer',
    water: 'Water Supply Officer',
    electricity: 'Electrical Engineer',
    road: 'Public Works Officer',
    public_works: 'Public Works Officer',
    street_light: 'Electrical Engineer',
    drainage: 'Sanitation Officer',
    others: 'General Officer'
  };

  return assignments[category] || 'General Officer';
};

/**
 * Generate AI response for complaint guidance
 */
export const generateComplaintGuidance = async (category, description) => {
  try {
    if (!openai && !genAI) {
      return getDefaultGuidance(category);
    }

    const prompt = `Provide brief guidance (2-3 sentences) for a citizen filing a complaint about ${category}. 
Description: ${description}

Give helpful tips on what information to include or immediate actions they can take.`;

    if (openai) {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are a helpful assistant for Kerala Panchayat citizens.' },
          { role: 'user', content: prompt }
        ],
        max_tokens: 150,
        temperature: 0.7
      });

      return completion.choices[0].message.content;
    }

    if (genAI) {
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    }
  } catch (error) {
    console.error('Guidance generation error:', error);
    return getDefaultGuidance(category);
  }
};

/**
 * Default guidance messages
 */
const getDefaultGuidance = (category) => {
  const guidance = {
    waste: 'Please include your ward number, street name, and the type of waste issue. Photos help us resolve faster.',
    water: 'Mention your connection number if available, and the exact nature of the water problem.',
    electricity: 'Include your consumer number and describe the electrical issue clearly.',
    road: 'Specify the exact location and describe the road condition. Photos are very helpful.',
    drainage: 'Describe the drainage issue and its location. Mention if there\'s overflow or blockage.',
    street_light: 'Provide the pole number if visible, or describe the exact location of the non-functional light.',
    others: 'Please provide as much detail as possible including location and photos if applicable.'
  };

  return guidance[category] || guidance.others;
};
