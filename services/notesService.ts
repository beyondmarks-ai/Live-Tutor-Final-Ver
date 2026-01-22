// Sophisticated Notes Generation with OpenAI + Gemini
export const generateProfessionalNotes = async (
  base64Image: string,
  openAIKey: string,
  onProgress?: (message: string) => void
) => {
  try {
    onProgress?.('🔍 Analyzing page with OpenAI...');

    // Step 1: OpenAI generates structured notes
    const openAIResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${openAIKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/jpeg;base64,${base64Image}`
                }
              },
              {
                type: 'text',
                text: `You are a professional educational content creator. Create EXAM-READY, PROFESSIONAL notes from this page.

STYLE REFERENCE - Match this quality:
✅ Short, conceptual, complete
✅ Deep understanding with examples for EVERY point
✅ Interactive emojis for memory anchoring 🧠✨
✅ Clean structure with clear headings
✅ Markdown formatting (bold, lists, code)

OUTPUT FORMAT (JSON):
{
  "title": "TOPIC NAME – CONCISE CONCEPT NOTES",
  "subtitle": "Exam-ready notes with examples and emojis",
  "keyPoints": [
    {
      "emoji": "🔹",
      "heading": "**1. Main Concept Name**",
      "content": "**Definition:**\\nClear, concise definition\\n\\n**Key Conditions/Points:**\\n- ⚙️ Point 1 with emoji\\n- 💰 Point 2 with emoji\\n- 🧑🤝🧑 Point 3 with emoji\\n\\n**Example:**\\nConcrete real-world example that clarifies the concept"
    },
    {
      "emoji": "🔹",
      "heading": "**2. Classification/Types**",
      "content": "**📌 A. Category Name:**\\n\\n**Subcategory 1:** 🌱\\n- Description\\n- Example: specific case\\n\\n**Subcategory 2:** 🪨\\n- Description\\n- Example: specific case"
    }
  ],
  "illustrations": [
    {
      "title": "Visual Diagram Title",
      "prompt": "Create educational infographic showing [concept]. Style: clean vector illustration, labeled components, pastel colors, white background, professional exam-ready design"
    }
  ],
  "formulas": [
    {
      "emoji": "📐",
      "name": "**Formula/Process Name**",
      "formula": "Step 1 → Step 2 → Step 3 → Result",
      "explanation": "What this represents and when to use it"
    }
  ]
}

CRITICAL RULES - FOLLOW EXACTLY:

🎯 CONTENT QUALITY:
✅ **Short & Concise** - No fluff, only essential concepts
✅ **Deep Conceptual** - Explain WHY and HOW, not just WHAT
✅ **Complete Coverage** - Don't leave anything important
✅ **Example for EVERY point** - Real-world, relatable examples
✅ **Exam-Ready** - Focus on what students need to remember

📝 STRUCTURE:
✅ Start with clear **Definition** or **Overview**
✅ List **Key Points/Conditions** with emojis
✅ Provide **Example** for each concept
✅ Use **Classification** sections (A, B, C) when categorizing
✅ End with **Remember This** key takeaways if applicable

🎨 EMOJI USAGE (Be generous!):
🔹 Main points | 📌 Categories | ⚙️ Technical | 💰 Economic
🧑🤝🧑 Social | 🌱 Living/Bio | 🪨 Non-living | ♻️ Renewable
⛽ Non-renewable | 🏠 Individual | 🌾 Community | 🇮🇳 National
🌐 International | 🔍 Potential | 🏭 Developed | 📦 Stock
🛢️ Reserves | ⏳ Time-based | 🐾 Biological | 🏗️ Infrastructure
🌾 Agriculture | 📈 Growth | ⚡ Energy | 🧠 Remember

📐 MARKDOWN FORMATTING:
✅ **Bold** for definitions, key terms, headings
✅ *Italic* for emphasis
✅ \`Code\` for formulas, technical terms
✅ → arrows for processes/flows
✅ Lists with emoji bullets
✅ \\n\\n for clear paragraph breaks

🖼️ ILLUSTRATIONS (2-3 prompts):
✅ Educational diagrams that clarify complex concepts
✅ Classification trees, flowcharts, comparison tables
✅ Style: "clean vector illustration, labeled, exam-ready infographic"

📊 STRUCTURE EXAMPLE:
{
  "keyPoints": [
    {
      "emoji": "🔹",
      "heading": "**1. What are Resources?**",
      "content": "**Definition:**\\nResources are anything from the environment that can satisfy human needs.\\n\\n**Key Conditions:**\\nA thing becomes a resource only when it is:\\n- ⚙️ **Technologically accessible**\\n- 💰 **Economically feasible**\\n- 🧑🤝🧑 **Culturally acceptable**\\n\\n**Example:**\\nPetroleum was not a resource before drilling technology existed."
    },
    {
      "emoji": "🔹",
      "heading": "**2. Classification of Resources**",
      "content": "**📌 A. Based on Origin:**\\n\\n**Biotic (Living):** 🌱\\n- Plants, animals, forests\\n- Example: timber, fish\\n\\n**Abiotic (Non-living):** 🪨\\n- Rocks, minerals, water\\n- Example: iron ore, petroleum"
    }
  ]
}

🎓 EXAM FOCUS:
✅ Include "Remember This" or "Exam Gold" points
✅ Highlight key differences and comparisons
✅ Mention practical applications
✅ Add memory anchors with emojis

Return ONLY valid JSON, no markdown formatting around the JSON itself.`
              }
            ]
          }
        ],
        max_tokens: 3000,
        temperature: 0.7
      })
    });

    if (!openAIResponse.ok) {
      throw new Error(`OpenAI API error: ${openAIResponse.statusText}`);
    }

    const openAIData = await openAIResponse.json();
    const responseText = openAIData.choices[0].message.content;

    // Extract JSON from response (in case it's wrapped in markdown)
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in OpenAI response');
    }

    const notesContent = JSON.parse(jsonMatch[0]);

    return {
      success: true,
      notes: notesContent
    };

  } catch (error: any) {
    console.error('Professional notes generation error:', error);
    return {
      success: false,
      error: error.message || 'Failed to generate notes'
    };
  }
};
