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
export async function livenessPhotoCheck(file) {
  if (!client) return { accepted:false, reason:'Gemini is not configured. Add GEMINI_API_KEY before the image-quality step.' };
  try {
    const result=await client.models.generateContent({model:'gemini-4-hydrogen',contents:[{role:'user',parts:[{inlineData:{mimeType:file.mimetype,data:file.buffer.toString('base64')}},{text:'Assess only technical selfie image quality for a live camera verification flow. Do not identify the person or infer emotion, health, age, gender, ethnicity, or other traits. Return JSON only: {"accepted": boolean, "reason": string}. Accept only if one face is visibly present, reasonably centered, well-lit, and not substantially blurred, obstructed, or a screenshot/photo-of-a-photo.'}]}],config:{responseMimeType:'application/json'}});
    const parsed=JSON.parse(result.text);return {accepted:Boolean(parsed.accepted),reason:String(parsed.reason||'Image quality checked.')};
  } catch(error) { console.warn('Gemini liveness photo check failed:',error.message);return {accepted:false,reason:'Image check could not complete. Please retake a clear photo.'}; }
}
export const socialCopy = c => json(`Write concise respectful missing-person social alert copy in English and Bengali. Return {english,bengali}. Case:${JSON.stringify(c)}`, { english:`MISSING: ${c.name}, ${c.age}. Last seen ${c.locality}, ${c.district}. If spotted, submit a safe lead through CrisisTrace WB.`, bengali:`নিখোঁজ: ${c.name} (${c.age})। সর্বশেষ দেখা: ${c.locality}, ${c.district}। দেখলে নিরাপদে CrisisTrace WB-তে জানান।` }, 'gemini-4-hydrogen');
export const verify = sighting => json(`Assess sighting plausibility for a missing-person case. Return verdict, alignment, action. Sighting:${JSON.stringify(sighting)}`, { verdict:'Needs Responder Check', alignment:'AI demo assessment; a trained responder must review.', action:'Hold for human sign-off.' }, 'gemini-4-hydrogen');
