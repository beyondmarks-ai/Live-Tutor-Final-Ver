import OpenAI from 'openai';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    dangerouslyAllowBrowser: true
});

interface NoteSection {
    heading: string;
    points: string[];
    imagePrompt?: string;
}

interface PageNotes {
    pageNumber: number;
    title: string;
    sections: NoteSection[];
    examples: string[];
    keyTakeaways: string[];
}

export async function generateStructuredPageNotes(
    pageContent: string,
    pageNumber: number
): Promise<PageNotes> {
    const prompt = `Analyze this educational PDF page content and create comprehensive study notes.

PAGE ${pageNumber} CONTENT:
${pageContent}

Create structured notes with:
1. Main title/topic
2. Multiple sections with headings and bullet points
3. Real-life examples
4. Key takeaways
5. Image prompts for educational illustrations

Return ONLY valid JSON in this exact format:
{
  "pageNumber": ${pageNumber},
  "title": "Main Topic Name",
  "sections": [
    {
      "heading": "Section Heading",
      "points": [
        "💡 Point 1",
        "🔹 Point 2"
      ],
      "imagePrompt": "Simple educational illustration showing [concept]"
    }
  ],
  "examples": [
    "✨ Real-life example 1",
    "✨ Real-life example 2"
  ],
  "keyTakeaways": [
    "⚡ Key point 1",
    "⚡ Key point 2"
  ]
}

REQUIREMENTS:
- Use emojis: 📚 💡 🔹 ✨ ⚡ 🎯
- Keep points concise (max 80 chars each)
- Include 2-3 image prompts for illustrations
- Make it easy for children to understand
- Include real-life examples
- Cover ALL important concepts`;

    try {
        console.log('🤖 Generating structured notes with OpenAI...');

        const response = await openai.chat.completions.create({
            model: 'gpt-4-turbo-preview',
            messages: [
                {
                    role: 'system',
                    content: 'You are an expert educational content creator. Generate comprehensive, well-structured study notes with image prompts. Always return valid JSON.'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            response_format: { type: 'json_object' },
            temperature: 0.7,
            max_tokens: 2000
        });

        const notesData = JSON.parse(response.choices[0].message.content || '{}');
        console.log('✅ Generated structured notes:', notesData.title);

        return notesData as PageNotes;
    } catch (error) {
        console.error('❌ Error generating notes:', error);
        throw error;
    }
}
