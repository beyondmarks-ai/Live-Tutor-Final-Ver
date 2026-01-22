// Example: How Conversation Memory Works
// This demonstrates the conversation tracking system

import { conversationMemory } from './services/conversationMemory';

// ============================================
// EXAMPLE 1: Basic Conversation Tracking
// ============================================

console.log('=== Example 1: Basic Conversation ===\n');

// Start a session
const sessionId = conversationMemory.startSession(
    'Physics_Chapter_5.pdf',
    12,
    'English'
);
console.log('Session started:', sessionId);

// User asks first question
conversationMemory.addTurn('user', 'What is photosynthesis?');
console.log('User asked: What is photosynthesis?');

// AI responds
conversationMemory.addTurn('ai', 'Photosynthesis is the process by which plants convert light energy into chemical energy. It occurs in chloroplasts and involves converting CO2 and water into glucose and oxygen.');
console.log('AI responded with explanation');

// User asks follow-up
conversationMemory.addTurn('user', 'How does chlorophyll work in this process?');
console.log('User asked follow-up question');

// AI responds
conversationMemory.addTurn('ai', 'Chlorophyll is the green pigment in plants that absorbs light energy. It specifically absorbs red and blue wavelengths while reflecting green light, which is why plants appear green.');
console.log('AI provided detailed answer');

// Get session data
const sessionData = conversationMemory.exportSessionForNotes(sessionId);
console.log('\nSession Summary:');
console.log('- Total turns:', sessionData?.metadata.totalTurns);
console.log('- Key questions:', sessionData?.summary.keyQuestions);
console.log('- Topics:', sessionData?.summary.topics);

// End session
conversationMemory.endSession();
console.log('\nSession ended\n');

// ============================================
// EXAMPLE 2: Multi-Topic Conversation
// ============================================

console.log('=== Example 2: Multi-Topic Conversation ===\n');

const session2 = conversationMemory.startSession(
    'Math_Calculus.pdf',
    45,
    'Hinglish'
);

// Topic 1: Derivatives
conversationMemory.addTurn('user', 'What is a derivative?');
conversationMemory.addTurn('ai', 'A derivative represents the rate of change of a function. It tells us how fast something is changing at any given point.');

conversationMemory.addTurn('user', 'How do I calculate derivatives?');
conversationMemory.addTurn('ai', 'You can use the power rule: d/dx(x^n) = n*x^(n-1). For example, the derivative of x^2 is 2x.');

// Topic 2: Integration
conversationMemory.addTurn('user', 'What about integration?');
conversationMemory.addTurn('ai', 'Integration is the reverse of differentiation. It finds the area under a curve and is denoted by the integral symbol ∫.');

conversationMemory.addTurn('user', 'Why is integration important?');
conversationMemory.addTurn('ai', 'Integration is crucial for calculating areas, volumes, and solving differential equations in physics and engineering.');

const session2Data = conversationMemory.exportSessionForNotes(session2);
console.log('Session 2 Summary:');
console.log('- Language:', session2Data?.metadata.language);
console.log('- Total questions:', session2Data?.summary.keyQuestions.length);
console.log('- Topics discussed:', session2Data?.summary.topics.slice(0, 5));

conversationMemory.endSession();
console.log('\nSession 2 ended\n');

// ============================================
// EXAMPLE 3: Conversation to Notes Flow
// ============================================

console.log('=== Example 3: Full Conversation to Notes ===\n');

const session3 = conversationMemory.startSession(
    'Chemistry_Reactions.pdf',
    8,
    'English'
);

// Simulate a tutoring session
const conversation = [
    { speaker: 'user', text: 'What is an exothermic reaction?' },
    { speaker: 'ai', text: 'An exothermic reaction is a chemical reaction that releases energy in the form of heat or light. The products have less energy than the reactants.' },
    { speaker: 'user', text: 'Can you give me an example?' },
    { speaker: 'ai', text: 'Sure! Combustion is a common example. When wood burns, it releases heat and light. Another example is the reaction between sodium and water.' },
    { speaker: 'user', text: 'What is the opposite of exothermic?' },
    { speaker: 'ai', text: 'The opposite is endothermic. Endothermic reactions absorb energy from their surroundings. Photosynthesis is a great example of an endothermic reaction.' },
    { speaker: 'user', text: 'How can I identify if a reaction is exothermic?' },
    { speaker: 'ai', text: 'Look for these signs: 1) Temperature increases, 2) Heat is released, 3) The reaction feels warm to touch, 4) ΔH (enthalpy change) is negative.' }
];

conversation.forEach(turn => {
    conversationMemory.addTurn(turn.speaker as 'user' | 'ai', turn.text);
});

console.log('Conversation completed with', conversation.length, 'turns');

// Export for notes generation
const notesData = conversationMemory.exportSessionForNotes(session3);

console.log('\nReady for Notes Generation:');
console.log('Session ID:', notesData?.metadata.sessionId);
console.log('File:', notesData?.metadata.fileName);
console.log('Page:', notesData?.metadata.pageNumber);
console.log('Total Turns:', notesData?.metadata.totalTurns);
console.log('\nKey Questions:');
notesData?.summary.keyQuestions.forEach((q, i) => {
    console.log(`  ${i + 1}. ${q}`);
});

console.log('\nQ&A Pairs for Notes:');
for (let i = 0; i < (notesData?.conversation.length || 0) - 1; i++) {
    const turn = notesData?.conversation[i];
    const nextTurn = notesData?.conversation[i + 1];

    if (turn?.speaker === 'user' && nextTurn?.speaker === 'ai') {
        console.log(`\nQ: ${turn.text}`);
        console.log(`A: ${nextTurn.text.substring(0, 100)}...`);
    }
}

conversationMemory.endSession();
console.log('\n✅ Session ready for image generation!\n');

// ============================================
// EXAMPLE 4: Image Generation Preview
// ============================================

console.log('=== Example 4: What Gets Generated ===\n');

const mockImageContent = {
    sessionInfo: {
        fileName: 'Chemistry_Reactions.pdf',
        pageNumber: 8,
        duration: '5 minutes',
        language: 'English'
    },
    keyQuestions: [
        'What is an exothermic reaction?',
        'Can you give me an example?',
        'What is the opposite of exothermic?',
        'How can I identify if a reaction is exothermic?'
    ],
    keyAnswers: [
        {
            question: 'What is an exothermic reaction?',
            answer: 'An exothermic reaction is a chemical reaction that releases energy in the form of heat or light. The products have less energy than the reactants.'
        },
        {
            question: 'Can you give me an example?',
            answer: 'Sure! Combustion is a common example. When wood burns, it releases heat and light. Another example is the reaction between sodium and water.'
        }
    ],
    topics: ['exothermic', 'reaction', 'energy', 'endothermic', 'combustion']
};

console.log('Image will contain:');
console.log('📄 File:', mockImageContent.sessionInfo.fileName);
console.log('📖 Page:', mockImageContent.sessionInfo.pageNumber);
console.log('⏱️ Duration:', mockImageContent.sessionInfo.duration);
console.log('🌐 Language:', mockImageContent.sessionInfo.language);
console.log('\n📚 Topics:', mockImageContent.topics.join(', '));
console.log('\n❓ Questions:', mockImageContent.keyQuestions.length);
console.log('💡 Answers:', mockImageContent.keyAnswers.length);

console.log('\n🎨 Image will be generated as:');
console.log('- Format: PNG');
console.log('- Size: 1200x1600px');
console.log('- Quality: 100%');
console.log('- Filename: BeyondMarks_LiveSession_Chemistry_Reactions.png');

console.log('\n✨ All done! The system is ready to use.\n');

// ============================================
// USAGE SUMMARY
// ============================================

console.log('=== How to Use in Your App ===\n');
console.log('1. Start Live Tutor session');
console.log('2. Conversation is automatically tracked');
console.log('3. Click green "Generate Notes" button');
console.log('4. Beautiful PNG image is downloaded');
console.log('5. Share anywhere!\n');

export { };
