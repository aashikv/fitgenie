import fs from 'fs';
import { GoogleGenAI } from "@google/genai";

function loadKeyFromDotEnv(path = '.env.local'){
  try{
    const raw = fs.readFileSync(path,'utf8');
    const m = raw.match(/^\s*GEMINI_API_KEY\s*=\s*(.+)\s*$/m);
    if(m && m[1] && m[1] !== 'PLACEHOLDER_API_KEY') return m[1].trim();
  }catch(e){}
  return process.env.GEMINI_API_KEY || process.env.API_KEY || null;
}

(async function(){
  const key = loadKeyFromDotEnv();
  if(!key){
    console.error('No GEMINI_API_KEY found in .env.local or environment.');
    process.exit(2);
  }

  const ai = new GoogleGenAI({ apiKey: key });
  try{
    const res = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'Say:\nHello from a tiny key-check (no secrets will be logged).',
      config: { responseMimeType: 'text/plain' }
    });
    if(res && res.text){
      console.log('API key appears to be valid — received a successful response.');
      process.exit(0);
    }else{
      console.error('Unexpected empty response from API.');
      process.exit(3);
    }
  }catch(err){
    // Print only the error message without echoing the key
    console.error('API call failed:', err?.message || err);
    process.exit(1);
  }
})();
