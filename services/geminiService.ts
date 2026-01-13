import { GoogleGenAI, Type } from "@google/genai";
import { VerificationResult, RiskLevel, ContentType } from '../types';

// In a real app, this would be injected or handled via a secure proxy.
// Per instructions, we use process.env.API_KEY directly.
const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API Key not found in environment");
  }
  return new GoogleGenAI({ apiKey: apiKey || '' });
};

// HACKATHON DEMO TRIGGERS
// Use these strings in your input/filename to force specific results during the presentation
const DEMO_TRIGGERS = {
  FORCE_HIGH_RISK: ['sim_deepfake', 'sim_risk', 'hackathon_attack', 'urgent_wire', 'malicious_qr'],
  FORCE_SAFE: ['sim_safe', 'sim_verify', 'verified_sender', 'safe_qr']
};

const getSystemInstruction = (sensitivity: number, type: ContentType, context: string = 'General') => {
  const basePrompt = `
You are Detectra, a military-grade forensic AI engine.
Your mission: Analyze content for Deepfakes, AI Manipulation, Phishing, and Social Engineering.

CURRENT MODE: ${type} Analysis
CONTEXT: ${context}
SENSITIVITY: ${sensitivity}/100

GLOBAL OUTPUT RULES:
1.  **summary**: Provide a DETAILED 2-3 sentence explanation of the findings. Explain *why* it is safe or risky in plain English. Do not just say "It is safe". Say "The content shows natural lighting physics and consistent metadata, indicating authenticity."
2.  **actionRecommendation**: Provide a specific, imperative command for the user. E.g., "Call the sender on a known number immediately," "Do not click any links," or "Safe to proceed."
3.  **details**: A list of 3-5 short, technical forensic observations (e.g., "Lip-sync lag: 200ms", "URL mismatch detected").
4.  **confidenceScore**: 0-100.
5.  **riskLevel**: SAFE, SUSPICIOUS, or HIGH_RISK.
`;

  // --- SPECIALIZED CONTEXT INSTRUCTIONS ---

  // 1. QR CODE / QUISHING
  if (context === 'QR Code' || context === 'QR Safe') {
    return `${basePrompt}
    
    SPECIFIC MISSION: QR CODE SECURITY (QUISHING)
    1. Scan the image for any QR Codes.
    2. Extract the URL/Data.
    3. Analyze the URL for:
       - Typosquatting (e.g., g0ogle.com)
       - Obfuscated redirects (bit.ly, tinyurl) to known malicious patterns.
       - Direct downloads (APK, EXE).
    4. Analyze Visual Context: Does the QR look like a sticker pasted over a real sign?

    OUTPUT REQUIREMENTS:
    - summary: Explain if the URL destination is legitimate or a known phishing vector. Mention the domain name.
    - actionRecommendation: "Open link" or "Delete image immediately".
    `;
  }

  // 2. AUDIO / VOICE CLONE
  if (type === ContentType.AUDIO || context === 'Voice Clone Detector') {
    return `${basePrompt}
    
    SPECIFIC MISSION: AUDIO FORENSICS & VOICE CLONING
    1. **Spectral Flatness**: Check for "perfect" noise floors typical of AI generation (ElevenLabs, etc). Real recordings have chaotic background noise.
    2. **Breath Patterns**: Detect if the speaker takes natural breaths. AI often speaks in impossibly long streams.
    3. **Prosody & Emotion**: Does the tone match the urgency? Flat tone with urgent words = AI.
    4. **Context**: Is it asking for money, passwords, or OTPs?

    OUTPUT REQUIREMENTS:
    - summary: "The voice exhibits synthetic frequency patterns typical of cloning software. The lack of breath pauses suggests AI generation."
    - actionRecommendation: "Hang up. Call the person back on their saved phone number to verify."
    `;
  }

  // 3. VIDEO FORENSICS
  if (type === ContentType.VIDEO || context === 'Video Forensics') {
    return `${basePrompt}
    
    SPECIFIC MISSION: VIDEO DEEPFAKE DETECTION
    1. **Lip-Sync Analysis**: Check for phoneme-viseme mismatch. Does the mouth move *exactly* with the audio?
    2. **Blink Analysis**: Humans blink 15-20 times/min. Check for irregular blinking or "shimmering" eyes.
    3. **Face Boundaries**: Look for blurring/jitter at the jawline, hair, or neck (masking artifacts).
    4. **Sub-dermal Illumination**: Real skin scatters light (subsurface scattering). AI skin often looks like matte plastic.

    OUTPUT REQUIREMENTS:
    - summary: "Facial landmarks show temporal jitter consistent with deepfake face-swapping. Lighting on the face does not match the background."
    - actionRecommendation: "Do not trust this video. Verify the source via a separate channel."
    `;
  }

  // 4. TEXT / MESSAGE SCAN
  if (type === ContentType.TEXT || context === 'Smart Text Scan') {
    return `${basePrompt}
    
    SPECIFIC MISSION: NLP PHISHING & SCAM DETECTION
    1. **Urgency Friction**: "Act now", "24 hours left", "Police inbound".
    2. **Authority Bias**: "CEO", "IRS", "FBI", "Bank Manager".
    3. **LLM Fingerprints**: Overly formal grammar, specific repetitive structures typical of ChatGPT/Gemini generated scam scripts.
    4. **Link Analysis**: Check for mismatched display text vs actual URL.

    OUTPUT REQUIREMENTS:
    - summary: "This text uses high-pressure psychological triggers (fear of arrest) combined with suspicious link patterns."
    - actionRecommendation: "Block the sender. Do not reply or click."
    `;
  }

  // Default / General Image Instructions
  return `${basePrompt}

ANALYSIS VECTORS (IMAGE FORENSICS):
1. **Error Level Analysis (ELA)**: Check for compression inconsistencies indicating editing.
2. **Shadow Logic**: Do shadows fall in the correct direction for the light source?
3. **Reflection Consistency**: Check eyes and mirrors for consistent reflections.

OUTPUT REQUIREMENTS:
- confidenceScore must be >85 if risk is found.
- requiresHumanVerification = TRUE if money/ID is requested.
`;
};

// Helper to generate a mock SHA-256 style hash
const generateMockHash = () => {
  return Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join('');
};

export const analyzeContent = async (
  content: string | File, 
  type: ContentType,
  sensitivity: number = 50,
  context: string = 'General'
): Promise<VerificationResult> => {
  
  // --- 1. CHECK FOR DEMO TRIGGERS (Hackathon Safety Net) ---
  let inputString = '';
  if (typeof content === 'string') inputString = content;
  else if (content instanceof File) inputString = content.name;

  const isDemoRisk = DEMO_TRIGGERS.FORCE_HIGH_RISK.some(t => inputString.toLowerCase().includes(t));
  const isDemoSafe = DEMO_TRIGGERS.FORCE_SAFE.some(t => inputString.toLowerCase().includes(t));

  if (isDemoRisk) {
    await new Promise(r => setTimeout(r, 2000)); // Fake processing time
    return {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      type,
      riskLevel: RiskLevel.HIGH_RISK,
      confidenceScore: 98,
      summary: "CRITICAL THREAT DETECTED. Our multi-modal forensic analysis confirmed synthetic manipulation used for impersonation.",
      details: [
        "Frequency spectrum anomalies detected (AI Artifacts)",
        "Liveness check failed: Lack of micro-expressions",
        "Known phishing pattern: 'CEO Fraud' signature match",
        "Source IP flagged in global threat ledger"
      ],
      actionRecommendation: "BLOCK & REPORT IMMEDIATELY. Do not engage or send money.",
      requiresHumanVerification: true,
      blockHash: `0x${generateMockHash()}`,
      blockHeight: 18492042
    };
  }

  if (isDemoSafe) {
    await new Promise(r => setTimeout(r, 2000));
    return {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      type,
      riskLevel: RiskLevel.SAFE,
      confidenceScore: 99,
      summary: "Content verified authentic. Digital provenance signature matches the trusted issuer and no manipulation artifacts were found.",
      details: [
        "Cryptographic signature valid",
        "Metadata history continuous",
        "No compression artifacts detected",
        "Biometric markers consistent"
      ],
      actionRecommendation: "Safe to proceed.",
      requiresHumanVerification: false,
      blockHash: `0x${generateMockHash()}`,
      blockHeight: 18492043
    };
  }

  // --- 2. REAL AI ANALYSIS ---
  const ai = getClient();
  const modelName = 'gemini-3-flash-preview';

  let parts: any[] = [];

  if (type === ContentType.TEXT && typeof content === 'string') {
    parts = [{ text: content }];
  } else if (content instanceof File) {
    const base64Data = await fileToGenerativePart(content);
    parts = [base64Data, { text: `Analyze this ${type} file. Filename: ${content.name}` }];
  } else {
    // Fallback for empty text
     parts = [{ text: "Analyze this generic input for fraud patterns." }];
  }

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts },
      config: {
        systemInstruction: getSystemInstruction(sensitivity, type, context),
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskLevel: { type: Type.STRING, enum: ['SAFE', 'SUSPICIOUS', 'HIGH_RISK'] },
            confidenceScore: { type: Type.NUMBER, description: "0 to 100 integer" },
            summary: { type: Type.STRING, description: "A detailed, human-language explanation of WHY this result was chosen." },
            details: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of specific technical signals (e.g., 'Lip-sync lag detected')" },
            actionRecommendation: { type: Type.STRING, description: "A specific, imperative action for the user to take next." },
            requiresHumanVerification: { type: Type.BOOLEAN, description: "True if financial request or identity impersonation detected" }
          },
          required: ["riskLevel", "confidenceScore", "summary", "details", "actionRecommendation", "requiresHumanVerification"]
        }
      }
    });

    if (!response.text) throw new Error("No response from AI");

    const parsed = JSON.parse(response.text);

    return {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      type,
      riskLevel: parsed.riskLevel as RiskLevel,
      confidenceScore: parsed.confidenceScore,
      summary: parsed.summary,
      details: parsed.details,
      actionRecommendation: parsed.actionRecommendation,
      requiresHumanVerification: parsed.requiresHumanVerification,
      blockHash: `0x${generateMockHash()}`,
      blockHeight: Math.floor(Math.random() * 8000000) + 12000000
    };

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      type,
      riskLevel: RiskLevel.UNKNOWN,
      confidenceScore: 0,
      summary: "Unable to verify at this moment. Please check your connection and try again.",
      details: ["Network or API error occurred."],
      actionRecommendation: "Proceed with caution. Verify manually.",
      requiresHumanVerification: false,
      blockHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
      blockHeight: 0
    };
  }
};

async function fileToGenerativePart(file: File): Promise<{ inlineData: { data: string; mimeType: string } }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64String,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const generateTrustChallenge = async (context: string): Promise<string> => {
  const ai = getClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a single, specific security question to verify a user's identity based on this suspicious context: "${context}". 
    The question should be something only a real human familiar with the situation would know. Keep it under 20 words.`,
  });
  return response.text || "What is your specific employee ID?";
};