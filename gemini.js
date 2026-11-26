import { GoogleGenAI } from '@google/genai';

const key = process.env.GEMINI_API_KEY;
const client = key ? new GoogleGenAI({ apiKey:key }) : null;

async function json(prompt, fallback, model='gemini-3.5-flash-lite') {
  if (!client) return { ...fallback, source:'demo fallback' };
  try {
    const result = await client.models.generateContent({ model, contents:prompt, config:{ responseMimeType:'application/json' } });
    return JSON.parse(result.text);
  } catch (error) { console.warn('Gemini fallback:', error.message); return { ...fallback, source:'demo fallback' }; }
}
export const intake = text => json(`Extract this missing-person note (English/Bengali/Hindi) into JSON fields: name, age, district, locality, clothing, notes. Do not invent facts. Note: ${text}`, { name:'',age:'',district:'',locality:'',clothing:'',notes:text });
export const triage = report => json(`Evaluate a missing person report for completeness, spam and contradictions. Return credibility (High|Needs Review|Flagged), reasons array. Report: ${JSON.stringify(report)}`, { credibility: report.name && report.phone && report.locality ? 'High':'Needs Review', reasons:['Demo rule screening completed'] });
export const imageRisk = file => {
  const suspicious = /ai|generated|midjourney|stable.?diffusion|dall.?e/i.test(file?.originalname || '');
  return suspicious
    ? { verdict:'Needs Review', reason:'Image metadata/name requires human authenticity review.' }
    : { verdict:'No automatic block', reason:'No basic file-risk signal found. AI detection is advisory; human review remains required.' };
};
export const socialCopy = c => json(`Write concise respectful missing-person social alert copy in English and Bengali. Return {english,bengali}. Case:${JSON.stringify(c)}`, { english:`MISSING: ${c.name}, ${c.age}. Last seen ${c.locality}, ${c.district}. If spotted, submit a safe lead through CrisisTrace WB.`, bengali:`নিখোঁজ: ${c.name} (${c.age})। সর্বশেষ দেখা: ${c.locality}, ${c.district}। দেখলে নিরাপদে CrisisTrace WB-তে জানান।` }, 'gemini-4-hydrogen');
export const verify = sighting => json(`Assess sighting plausibility for a missing-person case. Return verdict, alignment, action. Sighting:${JSON.stringify(sighting)}`, { verdict:'Needs Responder Check', alignment:'AI demo assessment; a trained responder must review.', action:'Hold for human sign-off.' }, 'gemini-4-hydrogen');
