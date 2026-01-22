import { GoogleGenAI, Modality, ThinkingLevel } from '@google/genai';

class LiveConnectionManager {
    private ai: GoogleGenAI | null = null;
    private activeSession: any = null;
    private isConnecting = false;
    private isReady = false;
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 3;

    /**
     * Pre-establish WebSocket connection when app loads
     */
    async initialize() {
        if (this.isConnecting || this.isReady) {
            console.log('⏭️ Connection already initializing or ready');
            return;
        }

        this.isConnecting = true;
        console.log('🔌 Pre-connecting Live Tutor WebSocket...');

        try {
            this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

            // Pre-establish WebSocket with minimal config
            this.activeSession = await this.ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-12-2025',
                config: {
                    responseModalities: [Modality.AUDIO],
                    speechConfig: {
                        voiceConfig: {
                            prebuiltVoiceConfig: { voiceName: 'Puck' }
                        }
                    },
                    generationConfig: {
                        thinkingConfig: {
                            thinkingLevel: ThinkingLevel.LOW
                        }
                    }
                },
                callbacks: {
                    onopen: () => {
                        console.log('✅ Live Tutor WebSocket PRE-CONNECTED and READY!');
                        this.isReady = true;
                        this.isConnecting = false;
                        this.reconnectAttempts = 0;
                    },
                    onclose: () => {
                        console.log('🔌 WebSocket closed, attempting reconnect...');
                        this.isReady = false;
                        this.handleReconnect();
                    },
                    onerror: (error) => {
                        console.error('❌ WebSocket error:', error);
                        this.isReady = false;
                        this.isConnecting = false;
                    },
                    onmessage: () => {
                        // Ignore messages during pre-connection
                    }
                }
            });

        } catch (error) {
            console.error('❌ Failed to pre-connect WebSocket:', error);
            this.isConnecting = false;
            this.isReady = false;
            this.handleReconnect();
        }
    }

    /**
     * Handle reconnection with exponential backoff
     */
    private handleReconnect() {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            console.warn('⚠️ Max reconnect attempts reached');
            return;
        }

        this.reconnectAttempts++;
        const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 10000);

        console.log(`🔄 Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);

        setTimeout(() => {
            this.initialize();
        }, delay);
    }

    /**
     * Get the pre-established connection and reconfigure it for the session
     */
    async getReadyConnection(
        voice: string,
        language: string,
        systemInstruction: string,
        callbacks: any
    ) {
        // If pre-connection is ready, close it and create new one with proper config
        if (this.isReady && this.activeSession) {
            console.log('⚡ Using pre-warmed connection - closing and recreating with session config...');

            try {
                // Close the pre-connection
                await this.activeSession.close();
            } catch (e) {
                console.warn('Warning closing pre-connection:', e);
            }
        }

        // Create new connection with full session config
        // This is still faster because the client is initialized
        if (!this.ai) {
            this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        }

        console.log('🚀 Creating session-specific connection...');

        const session = await this.ai.live.connect({
            model: 'gemini-2.5-flash-native-audio-preview-12-2025',
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: voice }
                    }
                },
                systemInstruction,
                generationConfig: {
                    thinkingConfig: {
                        thinkingLevel: ThinkingLevel.LOW
                    }
                }
            },
            callbacks
        });

        // After session ends, pre-connect again for next time
        const originalOnClose = callbacks.onclose;
        callbacks.onclose = () => {
            if (originalOnClose) originalOnClose();
            // Pre-connect again for next session
            setTimeout(() => this.initialize(), 1000);
        };

        return session;
    }

    /**
     * Check if ready
     */
    isConnectionReady(): boolean {
        return this.isReady;
    }

    /**
     * Cleanup
     */
    async cleanup() {
        console.log('🧹 Cleaning up connection manager...');

        if (this.activeSession) {
            try {
                await this.activeSession.close();
            } catch (e) {
                console.warn('Error closing session:', e);
            }
        }

        this.isReady = false;
        this.isConnecting = false;
        this.activeSession = null;
        this.ai = null;
        this.reconnectAttempts = 0;
    }
}

// Export singleton instance
export const liveConnectionManager = new LiveConnectionManager();
