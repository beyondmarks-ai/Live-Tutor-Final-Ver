import { GoogleGenAI } from '@google/genai';

const genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateEducationalIllustration(prompt: string): Promise<string> {
    try {
        console.log('🎨 Generating illustration:', prompt);

        const model = genAI.getGenerativeModel({ model: 'imagen-3.0-generate-001' });

        const result = await model.generateImages({
            prompt: `Educational illustration for students: ${prompt}. 
               Style: Clean, simple, colorful, cartoon-like, suitable for children.
               Quality: High resolution, clear, professional.
               Format: Simple and easy to understand.`,
            numberOfImages: 1,
            aspectRatio: '16:9'
        });

        if (result.images && result.images.length > 0) {
            // Return base64 image data
            const imageData = result.images[0];
            console.log('✅ Illustration generated successfully');
            return imageData;
        }

        throw new Error('No image generated');
    } catch (error) {
        console.error('❌ Error generating illustration:', error);
        throw error;
    }
}

export async function generateMultipleIllustrations(prompts: string[]): Promise<string[]> {
    console.log(`🎨 Generating ${prompts.length} illustrations...`);

    const images: string[] = [];

    for (let i = 0; i < prompts.length; i++) {
        try {
            const image = await generateEducationalIllustration(prompts[i]);
            images.push(image);
            console.log(`✅ Generated ${i + 1}/${prompts.length}`);
        } catch (error) {
            console.error(`❌ Failed to generate image ${i + 1}:`, error);
            images.push(''); // Empty placeholder
        }
    }

    return images;
}
