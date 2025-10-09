import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

let openai = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

let genAI = null;
if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

/**
 * Calculate AI match score between job and applicant
 */
export const calculateJobMatchScore = async (job, applicant) => {
  try {
    if (openai) {
      return await calculateWithOpenAI(job, applicant);
    }
    if (genAI) {
      return await calculateWithGemini(job, applicant);
    }
    return calculateWithRules(job, applicant);
  } catch (error) {
    console.error('AI match score error:', error);
    return calculateWithRules(job, applicant);
  }
};

const calculateWithOpenAI = async (job, applicant) => {
  try {
    const prompt = `Analyze job-applicant match:

Job:
- Title: ${job.title}
- Category: ${job.category}
- Required Skills: ${job.skills?.join(', ') || 'None'}
- Experience: ${job.experience?.min || 0}-${job.experience?.max || 0} years
- Education: ${job.education}

Applicant:
- Skills: ${applicant.skills?.join(', ') || 'None'}
- Experience: ${applicant.experience || 0} years
- Education: ${applicant.education}

Provide match score (0-100) and brief reasoning in JSON:
{"score": 0-100, "reasoning": "brief explanation", "strengths": ["strength1"], "gaps": ["gap1"]}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are a job matching AI. Analyze compatibility between jobs and candidates.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
      max_tokens: 300
    });

    const result = JSON.parse(completion.choices[0].message.content);
    return {
      score: result.score,
      reasoning: result.reasoning,
      strengths: result.strengths || [],
      gaps: result.gaps || [],
      aiProvider: 'openai'
    };
  } catch (error) {
    console.error('OpenAI match error:', error);
    throw error;
  }
};

const calculateWithGemini = async (job, applicant) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    const prompt = `Job-applicant match analysis. Respond with JSON only:
{"score": 0-100, "reasoning": "...", "strengths": [], "gaps": []}

Job: ${job.title}, Skills: ${job.skills?.join(', ')}
Applicant: ${applicant.experience}y exp, Skills: ${applicant.skills?.join(', ')}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return { ...parsed, aiProvider: 'gemini' };
    }
    throw new Error('Failed to parse Gemini response');
  } catch (error) {
    console.error('Gemini match error:', error);
    throw error;
  }
};

const calculateWithRules = (job, applicant) => {
  let score = 0;
  const strengths = [];
  const gaps = [];

  // Skills match (40 points)
  const jobSkills = job.skills?.map(s => s.toLowerCase()) || [];
  const applicantSkills = applicant.skills?.map(s => s.toLowerCase()) || [];
  const matchedSkills = jobSkills.filter(s => applicantSkills.includes(s));
  
  if (jobSkills.length > 0) {
    const skillScore = (matchedSkills.length / jobSkills.length) * 40;
    score += skillScore;
    if (matchedSkills.length > 0) {
      strengths.push(`Matches ${matchedSkills.length} required skills`);
    }
    if (matchedSkills.length < jobSkills.length) {
      gaps.push(`Missing ${jobSkills.length - matchedSkills.length} skills`);
    }
  }

  // Experience match (30 points)
  const requiredExp = job.experience?.min || 0;
  const applicantExp = applicant.experience || 0;
  
  if (applicantExp >= requiredExp) {
    score += 30;
    strengths.push('Meets experience requirement');
  } else {
    score += (applicantExp / requiredExp) * 30;
    gaps.push(`${requiredExp - applicantExp} years experience gap`);
  }

  // Education match (20 points)
  const educationLevels = ['10th', '12th', 'Diploma', 'Graduate', 'Post-Graduate'];
  const jobEduIndex = educationLevels.indexOf(job.education);
  const applicantEduIndex = educationLevels.indexOf(applicant.education);
  
  if (applicantEduIndex >= jobEduIndex || job.education === 'Any') {
    score += 20;
    strengths.push('Meets education requirement');
  } else {
    gaps.push('Education requirement not met');
  }

  // Location match (10 points)
  if (applicant.currentLocation && applicant.currentLocation.toLowerCase().includes(job.location.toLowerCase())) {
    score += 10;
    strengths.push('Local candidate');
  }

  return {
    score: Math.round(score),
    reasoning: `Match based on ${strengths.length} strengths and ${gaps.length} gaps`,
    strengths,
    gaps,
    aiProvider: 'rules'
  };
};

/**
 * Get job recommendations for user
 */
export const getJobRecommendations = async (userProfile, allJobs) => {
  const recommendations = [];

  for (const job of allJobs) {
    const matchResult = await calculateJobMatchScore(job, userProfile);
    if (matchResult.score >= 50) {
      recommendations.push({
        job,
        matchScore: matchResult.score,
        reasoning: matchResult.reasoning,
        strengths: matchResult.strengths
      });
    }
  }

  return recommendations.sort((a, b) => b.matchScore - a.matchScore).slice(0, 10);
};
