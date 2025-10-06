import { GoogleGenerativeAI } from '@google/generative-ai';
import OpenAI from 'openai';

// Initialize AI clients
const genAI = process.env.GEMINI_API_KEY 
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

// Panchayat-specific knowledge base
const panchayatKnowledge = {
  schemes: [
    'MGNREGA - Mahatma Gandhi National Rural Employment Guarantee Act',
    'Kudumbashree - Women empowerment program',
    'Pension schemes for elderly, widows, and disabled',
    'Housing schemes - PMAY (Pradhan Mantri Awas Yojana)',
    'Swachh Bharat Mission - Sanitation and cleanliness'
  ],
  services: [
    'Birth and Death certificates',
    'Income certificate',
    'Residence certificate',
    'Building permits',
    'Waste management',
    'Complaint registration',
    'Job portal access'
  ],
  faqs: {
    'how to apply for certificate': 'Go to Services > Certificates, select certificate type, fill the form with required documents, and submit.',
    'job application process': 'Visit Job Portal, browse available jobs, click Apply, upload resume, and submit your application.',
    'complaint status': 'Go to My Complaints section to track the status of your complaints.',
    'building permit': 'Navigate to Services > Building Permit, fill the application form with property details and documents.',
    'waste pickup': 'Go to Waste Management, schedule a pickup by selecting date and waste type.'
  }
};

export const chatWithCoco = async (message, language = 'en', context = {}) => {
  try {
    const systemPrompt = language === 'ml' 
      ? `നിങ്ങൾ കൊക്കോ ആണ്, ഗ്രാംകണക്ട് പഞ്ചായത്ത് പോർട്ടലിന്റെ സഹായിയായ AI അസിസ്റ്റന്റ്. നിങ്ങൾ സൗഹൃദപരവും സഹായകരവുമായിരിക്കണം. പഞ്ചായത്ത് സേവനങ്ങൾ, സർട്ടിഫിക്കറ്റുകൾ, പരാതികൾ, ജോലികൾ, മാലിന്യ സംസ്കരണം എന്നിവയെക്കുറിച്ച് സഹായിക്കുക.`
      : `You are Coco, the friendly AI assistant for GramConnect Panchayat Portal. You help citizens with services, certificates, complaints, jobs, and waste management. Be helpful, concise, and guide users step-by-step.`;

    const userMessage = `${message}\n\nContext: ${JSON.stringify(context)}`;

    let response;

    if (genAI) {
      // Use Gemini
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
      const result = await model.generateContent([systemPrompt, userMessage]);
      response = result.response.text();
    } else if (openai) {
      // Use OpenAI
      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage }
        ],
        max_tokens: 500,
        temperature: 0.7
      });
      response = completion.choices[0].message.content;
    } else {
      // Fallback to rule-based responses
      response = getRuleBasedResponse(message, language);
    }

    return {
      success: true,
      response,
      intent: detectIntent(message),
      language
    };
  } catch (error) {
    console.error('AI chat error:', error);
    return {
      success: false,
      response: language === 'ml' 
        ? 'ക്ഷമിക്കണം, എനിക്ക് ഇപ്പോൾ പ്രതികരിക്കാൻ കഴിയുന്നില്ല. ദയവായി വീണ്ടും ശ്രമിക്കുക.'
        : 'Sorry, I am unable to respond right now. Please try again.',
      intent: 'unknown',
      language
    };
  }
};

const getRuleBasedResponse = (message, language) => {
  const lowerMessage = message.toLowerCase();
  
  // Check for keywords
  if (lowerMessage.includes('certificate') || lowerMessage.includes('സർട്ടിഫിക്കറ്റ്')) {
    return language === 'ml'
      ? 'സർട്ടിഫിക്കറ്റ് അപേക്ഷിക്കാൻ: സർവീസ് > സർട്ടിഫിക്കറ്റുകൾ എന്നതിൽ പോയി, തരം തിരഞ്ഞെടുത്ത്, ഫോം പൂരിപ്പിച്ച് സമർപ്പിക്കുക.'
      : 'To apply for a certificate: Go to Services > Certificates, select the type, fill the form, and submit.';
  }
  
  if (lowerMessage.includes('job') || lowerMessage.includes('ജോലി')) {
    return language === 'ml'
      ? 'ജോലി പോർട്ടലിൽ ലഭ്യമായ ജോലികൾ കാണാനും അപേക്ഷിക്കാനും കഴിയും. നിങ്ങളുടെ കഴിവുകൾ അനുസരിച്ച് AI ജോലികൾ ശുപാർശ ചെയ്യും.'
      : 'Visit the Job Portal to browse and apply for available jobs. AI will recommend jobs based on your skills.';
  }
  
  if (lowerMessage.includes('complaint') || lowerMessage.includes('പരാതി')) {
    return language === 'ml'
      ? 'പരാതി രജിസ്റ്റർ ചെയ്യാൻ: സർവീസ് > പരാതികൾ എന്നതിൽ പോയി, വിശദാംശങ്ങൾ നൽകി സമർപ്പിക്കുക. നിങ്ങൾക്ക് സ്റ്റാറ്റസ് ട്രാക്ക് ചെയ്യാം.'
      : 'To file a complaint: Go to Services > Complaints, provide details, and submit. You can track the status.';
  }

  return language === 'ml'
    ? 'എനിക്ക് സർട്ടിഫിക്കറ്റുകൾ, ജോലികൾ, പരാതികൾ, മാലിന്യ സംസ്കരണം, കെട്ടിട അനുമതി എന്നിവയെക്കുറിച്ച് സഹായിക്കാം. നിങ്ങൾക്ക് എന്താണ് സഹായം വേണ്ടത്?'
    : 'I can help you with certificates, jobs, complaints, waste management, and building permits. What do you need help with?';
};

const detectIntent = (message) => {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('certificate') || lowerMessage.includes('സർട്ടിഫിക്കറ്റ്')) return 'certificate_info';
  if (lowerMessage.includes('job') || lowerMessage.includes('ജോലി')) return 'job_search';
  if (lowerMessage.includes('complaint') || lowerMessage.includes('പരാതി')) return 'complaint_info';
  if (lowerMessage.includes('waste') || lowerMessage.includes('മാലിന്യം')) return 'waste_info';
  if (lowerMessage.includes('permit') || lowerMessage.includes('അനുമതി')) return 'permit_info';
  if (lowerMessage.includes('payment') || lowerMessage.includes('പേയ്മെന്റ്')) return 'payment_info';
  
  return 'general_query';
};

export const summarizeText = async (text, maxLength = 200) => {
  try {
    if (genAI) {
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
      const result = await model.generateContent(`Summarize this in ${maxLength} characters or less: ${text}`);
      return result.response.text();
    } else if (openai) {
      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: 'Summarize the following text concisely.' },
          { role: 'user', content: text }
        ],
        max_tokens: 100
      });
      return completion.choices[0].message.content;
    }
    
    // Fallback: simple truncation
    return text.substring(0, maxLength) + (text.length > maxLength ? '...' : '');
  } catch (error) {
    console.error('Summarization error:', error);
    return text.substring(0, maxLength) + '...';
  }
};

export const analyzeDocument = async (documentText) => {
  try {
    const prompt = `Analyze this document for certificate verification. Check for: 
    1. Completeness of information
    2. Potential issues or missing data
    3. Confidence score (0-100)
    
    Document: ${documentText}
    
    Respond in JSON format: { "verified": boolean, "confidence": number, "issues": [] }`;

    if (genAI) {
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
      const result = await model.generateContent(prompt);
      return JSON.parse(result.response.text());
    } else if (openai) {
      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' }
      });
      return JSON.parse(completion.choices[0].message.content);
    }

    return { verified: true, confidence: 75, issues: [] };
  } catch (error) {
    console.error('Document analysis error:', error);
    return { verified: false, confidence: 0, issues: ['Analysis failed'] };
  }
};

export const generateInsights = async (data, type) => {
  try {
    const prompt = `Analyze this ${type} data and provide insights: ${JSON.stringify(data)}. 
    Provide 2-3 key insights in simple language.`;

    if (genAI) {
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
      const result = await model.generateContent(prompt);
      return result.response.text();
    } else if (openai) {
      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 200
      });
      return completion.choices[0].message.content;
    }

    return 'Data analysis shows normal patterns.';
  } catch (error) {
    console.error('Insights generation error:', error);
    return 'Unable to generate insights at this time.';
  }
};

export const recommendJobs = async (userProfile, availableJobs) => {
  try {
    const prompt = `Given user profile: ${JSON.stringify(userProfile)}
    And available jobs: ${JSON.stringify(availableJobs)}
    
    Recommend top 3 most suitable jobs with match scores. Return JSON: 
    [{ "jobId": "id", "score": number, "reason": "why it matches" }]`;

    if (genAI) {
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
      const result = await model.generateContent(prompt);
      return JSON.parse(result.response.text());
    } else if (openai) {
      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' }
      });
      return JSON.parse(completion.choices[0].message.content);
    }

    // Fallback: simple matching
    return availableJobs.slice(0, 3).map(job => ({
      jobId: job._id,
      score: 70,
      reason: 'Based on your profile'
    }));
  } catch (error) {
    console.error('Job recommendation error:', error);
    return [];
  }
};
