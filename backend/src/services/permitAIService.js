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
 * AI-based document and area validation
 */
export const validatePermitApplication = async (permitData) => {
  try {
    if (openai) {
      return await validateWithOpenAI(permitData);
    }
    
    if (genAI) {
      return await validateWithGemini(permitData);
    }
    
    return validateWithRules(permitData);
  } catch (error) {
    console.error('AI validation error:', error);
    return validateWithRules(permitData);
  }
};

/**
 * Validate using OpenAI
 */
const validateWithOpenAI = async (permitData) => {
  try {
    const prompt = `You are a building permit validation AI for Kerala Panchayat. Analyze this permit application:

Building Type: ${permitData.buildingType}
Area: ${permitData.area}
Purpose: ${permitData.purpose}
Ward: ${permitData.ward}
Documents: ${permitData.documents?.map(d => d.name).join(', ') || 'None'}

Validate:
1. Area-to-land-ratio compliance (Kerala building rules)
2. Document completeness (blueprint, ownership, tax receipt, NOC)
3. Building type appropriateness for stated purpose
4. Potential issues or missing documents

Respond with JSON only:
{
  "valid": true/false,
  "issues": ["issue1", "issue2"],
  "riskScore": 0-1,
  "suggestions": ["suggestion1", "suggestion2"],
  "missingDocuments": ["doc1", "doc2"],
  "complianceNotes": "brief notes"
}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a building permit validation expert for Kerala, India. Provide accurate compliance checks based on Kerala Panchayat building rules.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
      max_tokens: 500
    });

    const result = JSON.parse(completion.choices[0].message.content);
    return {
      ...result,
      validatedAt: new Date(),
      aiProvider: 'openai'
    };
  } catch (error) {
    console.error('OpenAI validation error:', error);
    throw error;
  }
};

/**
 * Validate using Gemini
 */
const validateWithGemini = async (permitData) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const prompt = `Validate this building permit application for Kerala Panchayat:

Building Type: ${permitData.buildingType}
Area: ${permitData.area}
Purpose: ${permitData.purpose}
Documents: ${permitData.documents?.map(d => d.name).join(', ') || 'None'}

Respond with JSON only:
{"valid": true/false, "issues": [], "riskScore": 0-1, "suggestions": [], "missingDocuments": []}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        ...parsed,
        validatedAt: new Date(),
        aiProvider: 'gemini'
      };
    }

    throw new Error('Failed to parse Gemini response');
  } catch (error) {
    console.error('Gemini validation error:', error);
    throw error;
  }
};

/**
 * Rule-based validation (fallback)
 */
const validateWithRules = (permitData) => {
  const issues = [];
  const suggestions = [];
  const missingDocuments = [];
  let riskScore = 0;

  // Required documents
  const requiredDocs = ['blueprint', 'ownership', 'tax receipt', 'noc'];
  const uploadedDocs = permitData.documents?.map(d => d.name.toLowerCase()) || [];

  requiredDocs.forEach(doc => {
    const found = uploadedDocs.some(uploaded => uploaded.includes(doc));
    if (!found) {
      missingDocuments.push(doc);
      issues.push(`Missing ${doc} document`);
      riskScore += 0.15;
    }
  });

  // Area validation
  const areaStr = String(permitData.area ?? '');
  const areaMatch = areaStr.match(/(\d+)/);
  if (areaMatch) {
    const areaSqft = parseInt(areaMatch[0]);
    
    if (permitData.buildingType === 'Residential' && areaSqft > 5000) {
      suggestions.push('Large residential area may require additional approvals');
      riskScore += 0.1;
    }
    
    if (permitData.buildingType === 'Commercial' && areaSqft > 10000) {
      suggestions.push('Commercial building over 10,000 sqft requires environmental clearance');
      riskScore += 0.15;
    }
  }

  // Purpose validation
  if (!permitData.purpose || permitData.purpose.length < 10) {
    issues.push('Purpose description is too brief');
    riskScore += 0.1;
  }

  const valid = issues.length === 0 && missingDocuments.length === 0;

  return {
    valid,
    issues,
    riskScore: Math.min(riskScore, 1),
    suggestions,
    missingDocuments,
    complianceNotes: valid ? 'Application appears complete' : 'Please address the issues mentioned',
    validatedAt: new Date(),
    aiProvider: 'rules'
  };
};

/**
 * Calculate permit fee based on building type and area
 */
export const calculatePermitFee = (buildingType, area) => {
  const areaStr = String(area ?? '');
  const areaMatch = areaStr.match(/(\d+)/);
  const areaSqft = areaMatch ? parseInt(areaMatch[0]) : 0;

  const baseRates = {
    'Residential': 5,
    'Commercial': 10,
    'Industrial': 15,
    'Agricultural': 3,
    'Mixed Use': 8,
    'Others': 5
  };

  const rate = baseRates[buildingType] || 5;
  const baseFee = areaSqft * rate;
  
  // Add processing fee
  const processingFee = 500;
  
  // Add GST (18%)
  const subtotal = baseFee + processingFee;
  const gst = subtotal * 0.18;
  
  return {
    baseFee,
    processingFee,
    gst: Math.round(gst),
    total: Math.round(subtotal + gst)
  };
};

/**
 * Suggest optimal building category
 */
export const suggestBuildingCategory = async (purpose) => {
  const keywords = {
    'Residential': ['house', 'home', 'residence', 'apartment', 'villa', 'flat'],
    'Commercial': ['shop', 'store', 'office', 'business', 'commercial', 'retail'],
    'Industrial': ['factory', 'warehouse', 'industrial', 'manufacturing', 'plant'],
    'Agricultural': ['farm', 'agricultural', 'barn', 'storage', 'cattle'],
    'Mixed Use': ['mixed', 'residential commercial', 'shop house']
  };

  const purposeLower = purpose.toLowerCase();
  
  for (const [category, words] of Object.entries(keywords)) {
    if (words.some(word => purposeLower.includes(word))) {
      return {
        suggested: category,
        confidence: 0.8,
        reason: `Purpose mentions "${words.find(w => purposeLower.includes(w))}"`
      };
    }
  }

  return {
    suggested: 'Others',
    confidence: 0.3,
    reason: 'Unable to determine specific category'
  };
};
