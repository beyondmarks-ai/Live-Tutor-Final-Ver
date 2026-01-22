/**
 * Image Generation Model Configuration
 * 
 * This file allows you to easily switch between different image generation models
 * and customize their settings.
 */

export interface ImageModelConfig {
    name: string;
    model: string;
    aspectRatio: string;
    description: string;
    bestFor: string[];
}

/**
 * Available Image Generation Models
 */
export const IMAGE_MODELS: Record<string, ImageModelConfig> = {
    // Gemini Flash Image - Fast and efficient
    GEMINI_FLASH: {
        name: 'Gemini 2.5 Flash Image',
        model: 'gemini-2.5-flash-image',
        aspectRatio: '16:9',
        description: 'Fast, efficient image generation with good quality',
        bestFor: ['Quick generation', 'Real-time use', 'Cost-effective']
    },

    // Gemini Pro Image - Higher quality (if available)
    GEMINI_PRO: {
        name: 'Gemini 2.5 Pro Image',
        model: 'gemini-2.5-pro-image',
        aspectRatio: '16:9',
        description: 'Higher quality image generation with more detail',
        bestFor: ['Premium quality', 'Complex diagrams', 'Publication-ready']
    },

    // Imagen 3 - Google's dedicated image model (if you have access)
    IMAGEN_3: {
        name: 'Imagen 3',
        model: 'imagen-3.0-generate-001',
        aspectRatio: '16:9',
        description: 'Google\'s state-of-the-art image generation model',
        bestFor: ['Photorealistic images', 'Artistic quality', 'Complex scenes']
    },
};

/**
 * Current Active Model Configuration
 * 
 * CHANGE THIS to switch between models:
 * - 'GEMINI_FLASH' (default, fast)
 * - 'GEMINI_PRO' (higher quality)
 * - 'IMAGEN_3' (if you have access)
 */
export const ACTIVE_INFOGRAPHIC_MODEL: keyof typeof IMAGE_MODELS = 'GEMINI_FLASH';

/**
 * Get the current active model configuration
 */
export const getActiveImageModel = (): ImageModelConfig => {
    return IMAGE_MODELS[ACTIVE_INFOGRAPHIC_MODEL];
};

/**
 * Custom Model Override
 * 
 * If you want to use a completely different model not listed above,
 * set this to your custom model name. Leave as null to use ACTIVE_INFOGRAPHIC_MODEL.
 */
export const CUSTOM_MODEL_OVERRIDE: string | null = null;

/**
 * Aspect Ratio Options
 */
export const ASPECT_RATIOS = {
    PORTRAIT_MOBILE: '9:16',    // Perfect for mobile phones
    SQUARE: '1:1',              // Instagram square posts
    LANDSCAPE: '16:9',          // Desktop/presentation (DEFAULT)
    PORTRAIT_STORY: '9:21',     // Instagram/Snapchat stories
    WIDE: '21:9',               // Ultra-wide displays
} as const;

/**
 * Quality Settings
 */
export const QUALITY_PRESETS = {
    DRAFT: {
        model: 'gemini-2.5-flash-image',
        aspectRatio: '16:9',
        description: 'Fast generation for previews'
    },
    STANDARD: {
        model: 'gemini-2.5-flash-image',
        aspectRatio: '16:9',
        description: 'Balanced quality and speed'
    },
    HIGH: {
        model: 'gemini-2.5-pro-image',
        aspectRatio: '16:9',
        description: 'High quality for final output'
    }
} as const;
