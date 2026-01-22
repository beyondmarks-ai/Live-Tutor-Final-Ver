// Conversation Memory Service for Live Tutor Sessions
// Records all user-AI interactions and generates structured notes

export interface ConversationTurn {
    timestamp: number;
    speaker: 'user' | 'ai';
    text: string;
    audioTranscript?: string;
    context?: {
        pageNumber?: number;
        topic?: string;
        questionType?: 'what' | 'how' | 'why' | 'clarification' | 'general';
    };
}

export interface ConversationSession {
    sessionId: string;
    startTime: number;
    endTime?: number;
    fileName: string;
    pageNumber: number;
    language: string;
    turns: ConversationTurn[];
    topics: string[];
    keyQuestions: string[];
}

class ConversationMemoryService {
    private currentSession: ConversationSession | null = null;
    private sessions: ConversationSession[] = [];

    // Start a new conversation session
    startSession(fileName: string, pageNumber: number, language: string): string {
        const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        this.currentSession = {
            sessionId,
            startTime: Date.now(),
            fileName,
            pageNumber,
            language,
            turns: [],
            topics: [],
            keyQuestions: []
        };

        return sessionId;
    }

    // Add a conversation turn
    addTurn(speaker: 'user' | 'ai', text: string, context?: ConversationTurn['context']) {
        if (!this.currentSession) {
            console.warn('No active session. Starting new session.');
            return;
        }

        const turn: ConversationTurn = {
            timestamp: Date.now(),
            speaker,
            text,
            context
        };

        this.currentSession.turns.push(turn);

        // Extract topics and questions
        if (speaker === 'user') {
            this.extractTopicsAndQuestions(text);
        }
    }

    // Extract topics and questions from user input
    private extractTopicsAndQuestions(text: string) {
        if (!this.currentSession) return;

        const lowerText = text.toLowerCase();

        // Detect question types
        const questionWords = ['what', 'how', 'why', 'when', 'where', 'which', 'who'];
        const isQuestion = questionWords.some(word => lowerText.includes(word)) || lowerText.includes('?');

        if (isQuestion && !this.currentSession.keyQuestions.includes(text)) {
            this.currentSession.keyQuestions.push(text);
        }

        // Extract potential topics (simple heuristic - can be enhanced with NLP)
        const words = text.split(' ').filter(w => w.length > 4);
        words.forEach(word => {
            if (!this.currentSession!.topics.includes(word)) {
                this.currentSession!.topics.push(word);
            }
        });
    }

    // End current session
    endSession() {
        if (this.currentSession) {
            this.currentSession.endTime = Date.now();
            this.sessions.push(this.currentSession);
            const session = this.currentSession;
            this.currentSession = null;
            return session;
        }
        return null;
    }

    // Get current session
    getCurrentSession(): ConversationSession | null {
        return this.currentSession;
    }

    // Get all sessions
    getAllSessions(): ConversationSession[] {
        return this.sessions;
    }

    // Get session by ID
    getSessionById(sessionId: string): ConversationSession | null {
        return this.sessions.find(s => s.sessionId === sessionId) || null;
    }

    // Clear all sessions
    clearAllSessions() {
        this.sessions = [];
        this.currentSession = null;
    }

    // Export session as structured data for notes generation
    exportSessionForNotes(sessionId?: string): any {
        const session = sessionId
            ? this.getSessionById(sessionId)
            : this.currentSession;

        if (!session) return null;

        const duration = (session.endTime || Date.now()) - session.startTime;
        const durationMinutes = Math.floor(duration / 60000);

        return {
            metadata: {
                sessionId: session.sessionId,
                fileName: session.fileName,
                pageNumber: session.pageNumber,
                language: session.language,
                startTime: new Date(session.startTime).toISOString(),
                endTime: session.endTime ? new Date(session.endTime).toISOString() : null,
                duration: `${durationMinutes} minutes`,
                totalTurns: session.turns.length
            },
            conversation: session.turns.map(turn => ({
                speaker: turn.speaker,
                text: turn.text,
                timestamp: new Date(turn.timestamp).toLocaleTimeString(),
                context: turn.context
            })),
            summary: {
                topics: session.topics.slice(0, 10), // Top 10 topics
                keyQuestions: session.keyQuestions,
                userMessages: session.turns.filter(t => t.speaker === 'user').length,
                aiResponses: session.turns.filter(t => t.speaker === 'ai').length
            }
        };
    }
}

// Singleton instance
export const conversationMemory = new ConversationMemoryService();
