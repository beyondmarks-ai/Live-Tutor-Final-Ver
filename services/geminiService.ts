
import { GoogleGenAI, Type, GenerateContentResponse, Modality, Chat } from "@google/genai";
import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://esm.sh/pdfjs-dist@4.0.379/build/pdf.worker.mjs`;

const getAIClient = () => {
  if (!process.env.API_KEY) {
    throw new Error("API Key not found in environment.");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const getPdfInfo = async (file: File): Promise<{ totalPages: number }> => {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  return { totalPages: pdf.numPages };
};

export const renderPdfToImage = async (file: File, pageNumber: number = 1): Promise<string> => {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const page = await pdf.getPage(pageNumber);
  const viewport = page.getViewport({ scale: 2.5 });
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  canvas.height = viewport.height;
  canvas.width = viewport.width;
  if (!context) throw new Error("Canvas context failed");
  await page.render({ canvasContext: context, viewport: viewport }).promise;
  return canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
};

export const generateImage = async (prompt: string): Promise<string | null> => {
  const ai = getAIClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [{ text: `High-quality, clean, professional educational diagram for: ${prompt}. Minimalistic, white background, scientific/academic style, ultra-clear labels, digital vector art.` }],
      },
      config: {
        imageConfig: { aspectRatio: "16:9" }
      }
    });
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    return null;
  } catch (error) {
    console.error("Image gen failed", error);
    return null;
  }
};

export const generateEducationalNotes = async (
  topic: string,
  keyPoints: string[],
  diagrams: string[],
  formulas: string[],
  pdfPageBase64?: string // Optional: PDF page for context
): Promise<{ structuredData: any } | null> => {
  const ai = getAIClient();

  try {
    console.log('📚 Generating professional notes from session data...', {
      topic,
      keyPointsCount: keyPoints.length,
      diagramsCount: diagrams.length,
      formulasCount: formulas.length,
      hasPdfPage: !!pdfPageBase64
    });

    // STEP 1: Analyze content and create structured JSON
    const analysisPrompt = `You are an expert educational content analyzer. Analyze the following study session data and create a comprehensive, well-structured JSON for professional notes.

**PDF PAGE CONTENT:**
${pdfPageBase64 ? '[PDF page image provided for visual context]' : '[No PDF page provided]'}

**WHITEBOARD SESSION DATA:**
- Topic: ${topic}
- Key Points Discussed: ${keyPoints.join('; ')}
- Diagrams/Concepts: ${diagrams.join('; ')}
- Formulas: ${formulas.join('; ')}

**YOUR TASK:**
Create a detailed JSON structure for professional study notes.

**CRITICAL REQUIREMENTS:**
1. Analyze BOTH the PDF page content and whiteboard session data
2. Combine insights from both sources intelligently
3. Eliminate ALL repetition - if something appears in both PDF and whiteboard, mention it ONCE
4. Create a clear hierarchy: Main Topic → Key Points → Supporting Details
5. Be comprehensive yet concise

**LANGUAGE STYLE - SIMPLE & EASY TO UNDERSTAND:**
- Write like you're teaching a 10-year-old child
- Use SIMPLE words, avoid complex jargon
- Keep sentences SHORT (max 15 words)
- Use examples from everyday life
- Explain concepts step-by-step
- Use phrases like: "Think of it like...", "Imagine if...", "It's just like when..."
- Break complex ideas into small, digestible parts
- Use analogies and comparisons

**EXAMPLES OF SIMPLE LANGUAGE:**
❌ Complex: "The photosynthesis process involves chlorophyll absorbing light energy"
✅ Simple: "Plants use sunlight to make food. It's like cooking, but with light!"

❌ Complex: "The transformation process requires systematic implementation"
✅ Simple: "Change happens step by step. Like building with blocks!"

❌ Complex: "Resources are categorized based on their origin and exhaustibility"
✅ Simple: "We group resources by where they come from. Like sorting toys!"

**OUTPUT FORMAT (JSON):**
{
  "mainTopic": "Clear, simple topic name",
  "subtitle": "One-line simple explanation",
  "keyPoints": [
    {
      "title": "Simple Point Title",
      "explanation": "Easy explanation using simple words (2-3 short sentences). Like teaching a child."
    },
    {
      "title": "Simple Point Title",
      "explanation": "Easy explanation. Use everyday examples."
    },
    {
      "title": "Simple Point Title",
      "explanation": "Easy explanation. Break it down simply."
    }
  ],
  "detailBoxes": [
    {
      "type": "formula/diagram/definition/example",
      "title": "Simple Box Title",
      "content": "Easy content. Simple words. Short sentences."
    },
    {
      "type": "formula/diagram/definition/example",
      "title": "Simple Box Title",
      "content": "Easy content. Use examples kids understand."
    },
    {
      "type": "formula/diagram/definition/example",
      "title": "Simple Box Title",
      "content": "Easy content. Like explaining to a friend."
    },
    {
      "type": "formula/diagram/definition/example",
      "title": "Simple Box Title",
      "content": "Easy content. Clear and simple."
    }
  ]
}

Return ONLY the JSON, no other text.`;

    const contentParts: any[] = [{ text: analysisPrompt }];
    if (pdfPageBase64) {
      contentParts.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: pdfPageBase64
        }
      });
    }

    console.log('🔄 Calling Gemini API...');
    const analysisResult = await ai.models.generateContent({
      model: 'gemini-2.0-flash-exp',
      contents: [{ role: 'user', parts: contentParts }]
    });

    const analysisText = analysisResult.text || '';
    console.log('✅ API Response received, length:', analysisText.length);
    console.log('📄 Raw response preview:', analysisText.substring(0, 200));

    // Extract JSON from response
    const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error('❌ No JSON found in analysis response');
      console.error('Full response:', analysisText);
      throw new Error('No valid JSON found in API response');
    }

    console.log('🔍 Parsing JSON...');
    const structuredData = JSON.parse(jsonMatch[0]);
    console.log('✅ Structured data created:', structuredData);

    return { structuredData };

  } catch (error) {
    console.error('❌ Error generating notes:', error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    throw error; // Re-throw to let the caller handle it
  }
};





export const generateSmartNote = async (
  fileBase64: string,
  topic: string,
  language: string,
  additionalContext: string = ""
): Promise<{ text: string, imagePrompt: string }> => {
  const ai = getAIClient();
  const langPrompt = language === 'Hinglish' ? 'Hinglish (Hinglish/English mix)' : language;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        { inlineData: { data: fileBase64, mimeType: 'image/jpeg' } },
        {
          text: `Based on this textbook page, create a beautiful, professional study note section for the topic: "${topic}".
  ${additionalContext ? `Include these points from the session: ${additionalContext}` : ""}

Structure:
- Professional Header
  - Detailed Concept Explanation(Step - by - step)
    - Key Equations or Facts
      - Summary of logic
        - VISUAL_PROMPT: [A descriptive prompt for an AI image generator to illustrate this concept]

Language: ${langPrompt}. Use Markdown.`
        },
      ],
    },
  });

  const fullText = response.text || "";
  const promptMatch = fullText.match(/VISUAL_PROMPT:\s*(.*)/);
  const imagePrompt = promptMatch ? promptMatch[1] : topic;
  const cleanText = fullText.replace(/VISUAL_PROMPT:.*/, "").trim();

  return { text: cleanText, imagePrompt };
};

/**
 * Socratic Mentorship: Leading questions instead of direct answers.
 */
export const startSocraticSession = async (
  fileBase64: string,
  topic: string,
  language: string
): Promise<string> => {
  const ai = getAIClient();
  const langPrompt = language === 'Hinglish' ? 'Hinglish' : language;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        { inlineData: { data: fileBase64, mimeType: 'image/jpeg' } },
        {
          text: `You are a Socratic Mentor. The student is studying the provided textbook page. Topic: "${topic}".
        
        CRITICAL RULE:
        - You must ONLY ask questions based on information VISIBLE on this specific page.
        - Do NOT bring in outside general knowledge unless absolutely necessary to explain a basic term on the page.
        - If the student goes off-topic, bring them back to the diagram/text on the page.

        GOAL: Guide the student to understand the page content using ONLY questions.
        
        RULES:
        1. Ask exactly ONE short question at a time.
        2. NEVER give the answer.
        3. Keep your response under 30 words.
        4. Focus on the specific diagrams, text, or formulas shown in the image.
        
        Language: ${langPrompt}.`
        },
      ],
    },
  });
  return response.text || "Let's start by thinking about what you already know about this.";
};

export const continueSocraticSession = async (
  fileBase64: string,
  topic: string,
  history: { role: 'user' | 'model', text: string }[],
  userInput: string,
  language: string
): Promise<string> => {
  const ai = getAIClient();
  const langPrompt = language === 'Hinglish' ? 'Hinglish' : language;

  // Build conversation with image context maintained throughout
  const systemMessage = `You are a Socratic Mentor. Guide the student to understand "${topic}" using ONLY the provided page context.
RULES:
1. Stay strictly bound to the textbook page content shown in the image.
2. Ask ONE short question at a time.
3. Focus on what is visible (diagrams, text) in the context.
4. If user strays, ask: "How does that relate to what we see here?"
5. Keep responses SHORT (max 2 sentences).
Language: ${langPrompt}.`;

  // Build full conversation history with image
  const contents: any[] = [];

  // First message includes the image and system instruction
  contents.push({
    role: 'user',
    parts: [
      { inlineData: { data: fileBase64, mimeType: 'image/jpeg' } },
      { text: systemMessage }
    ]
  });

  // Add conversation history
  history.forEach(msg => {
    contents.push({
      role: msg.role,
      parts: [{ text: msg.text }]
    });
  });

  // Add current user input
  contents.push({
    role: 'user',
    parts: [{ text: userInput }]
  });

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: contents
  });

  return response.text || "Interesting. Tell me more about why you think that?";
};

export const summarizePage = async (fileBase64: string, mimeType: string, language: string): Promise<string> => {
  const ai = getAIClient();
  const langPrompt = language === 'Hinglish' ? 'Hinglish' : language;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { data: fileBase64, mimeType: 'image/jpeg' } },
        { text: `Provide a master summary of this page in ${langPrompt}. Focus on critical exam - oriented points.` },
      ],
    },
  });
  return response.text || "Summary failed.";
};

export const askQuestionAboutPage = async (
  fileBase64: string,
  mimeType: string,
  question: string,
  language: string,
  complexity: string
): Promise<string> => {
  const ai = getAIClient();
  const langPrompt = language === 'Hinglish' ? 'Hinglish' : language;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { data: fileBase64, mimeType: 'image/jpeg' } },
        {
          text: `Analyze the image and answer: "${question}"
        
        Language: ${langPrompt}
        Level: ${complexity}
        
        CRITICAL: Give 3-4 SHORT points. Each point should be ONE sentence only.
        Use emojis like 💡 📚 ⚡ ✅ 🔍 at the start of each point.
        Keep each point under 15 words.`
        },
      ],
    },
  });

  let answer = response.text || "Answer error.";

  // POST-PROCESSING: Force bullet point formatting
  // Remove any existing bullet characters and clean up
  answer = answer.replace(/^[•\-\*]\s*/gm, '').trim();

  // Split by sentences or periods, filter out empty lines
  const sentences = answer
    .split(/[.!?]\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 0 && s.length < 200); // Ignore very long or empty sentences

  // Take first 3-4 sentences and format as bullets
  const emojis = ['💡', '📚', '⚡', '✅', '🔍', '📊', '🎯'];
  const formattedPoints = sentences
    .slice(0, 4)
    .map((sentence, i) => {
      // Add period if missing
      const text = sentence.endsWith('.') || sentence.endsWith('!') || sentence.endsWith('?')
        ? sentence
        : sentence + '.';

      // Extract emoji if already present, otherwise add one
      const emojiMatch = text.match(/^([\u{1F300}-\u{1F9FF}])\s*/u);
      if (emojiMatch) {
        return `• ${text}`;
      } else {
        const emoji = emojis[i % emojis.length];
        return `• ${emoji} ${text}`;
      }
    })
    .join('\n\n'); // Double newline for spacing

  return formattedPoints || answer;
};

export function addWavHeader(pcmData: Uint8Array, sampleRate: number): Uint8Array {
  const header = new ArrayBuffer(44);
  const view = new DataView(header);
  const writeString = (offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) view.setUint8(offset + i, string.charCodeAt(i));
  };
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + pcmData.length, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, pcmData.length, true);
  const wav = new Uint8Array(44 + pcmData.length);
  wav.set(new Uint8Array(header), 0);
  wav.set(pcmData, 44);
  return wav;
}

export const explainMultiSpeaker = async (
  fileBase64: string,
  mimeType: string,
  context: string,
  language: string
): Promise<{ text: string, audioBase64?: string }> => {
  const ai = getAIClient();
  const langPrompt = language === 'Hinglish' ? 'Hinglish' : language;
  const textResponse = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        { inlineData: { data: fileBase64, mimeType: 'image/jpeg' } },
        { text: `Conversation between characters from "${context}" about this topic in ${langPrompt}.` }
      ],
    },
  });
  const dialogueText = textResponse.text || "";
  try {
    const audioResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: dialogueText }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          multiSpeakerVoiceConfig: {
            speakerVoiceConfigs: [
              { speaker: 'Character1', voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
              { speaker: 'Character2', voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } } }
            ]
          }
        }
      }
    });
    return { text: dialogueText, audioBase64: audioResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data };
  } catch (e) {
    return { text: dialogueText };
  }
};

export function decode(base64: string) {
  const b = atob(base64);
  const res = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) res[i] = b.charCodeAt(i);
  return res;
}

export function encode(bytes: Uint8Array) {
  let r = '';
  for (let i = 0; i < bytes.byteLength; i++) r += String.fromCharCode(bytes[i]);
  return btoa(r);
}

export async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const d = new Int16Array(data.buffer);
  const f = d.length / numChannels;
  const b = ctx.createBuffer(numChannels, f, sampleRate);
  for (let c = 0; c < numChannels; c++) {
    const ch = b.getChannelData(c);
    for (let i = 0; i < f; i++) ch[i] = d[i * numChannels + c] / 32768.0;
  }
  return b;
}
