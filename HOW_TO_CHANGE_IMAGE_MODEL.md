# 🎨 How to Change the Image Generation Model

## Quick Guide

### **Method 1: Change the Active Model (Recommended)**

Open `config/imageModels.ts` and change this line:

```typescript
export const ACTIVE_INFOGRAPHIC_MODEL: keyof typeof IMAGE_MODELS = 'GEMINI_FLASH';
```

**Available Options:**
- `'GEMINI_FLASH'` - Fast, efficient (default)
- `'GEMINI_PRO'` - Higher quality (if available)
- `'IMAGEN_3'` - Google's dedicated image model (if you have access)

**Example:**
```typescript
// For higher quality infographics
export const ACTIVE_INFOGRAPHIC_MODEL: keyof typeof IMAGE_MODELS = 'GEMINI_PRO';
```

---

### **Method 2: Use a Custom Model**

If you want to use a model not listed in the config, set the `CUSTOM_MODEL_OVERRIDE`:

```typescript
export const CUSTOM_MODEL_OVERRIDE: string | null = 'your-custom-model-name';
```

**Example:**
```typescript
// Use a custom model
export const CUSTOM_MODEL_OVERRIDE: string | null = 'gemini-3.0-ultra-image';
```

---

## 📋 Available Models Comparison

| Model | Speed | Quality | Cost | Best For |
|-------|-------|---------|------|----------|
| **gemini-2.5-flash-image** | ⚡⚡⚡ Fast | ⭐⭐⭐ Good | 💰 Low | Real-time generation, quick previews |
| **gemini-2.5-pro-image** | ⚡⚡ Medium | ⭐⭐⭐⭐ Excellent | 💰💰 Medium | Final outputs, complex diagrams |
| **imagen-3.0-generate-001** | ⚡ Slower | ⭐⭐⭐⭐⭐ Outstanding | 💰💰💰 High | Publication-quality, photorealistic |

---

## 🔧 Advanced Configuration

### Change Aspect Ratio

In `config/imageModels.ts`, modify the aspect ratio for any model:

```typescript
GEMINI_FLASH: {
  name: 'Gemini 2.5 Flash Image',
  model: 'gemini-2.5-flash-image',
  aspectRatio: '1:1',  // Changed from 9:16 to square
  // ...
}
```

**Available Aspect Ratios:**
- `'9:16'` - Portrait mobile (default)
- `'1:1'` - Square (Instagram)
- `'16:9'` - Landscape
- `'9:21'` - Story format
- `'21:9'` - Ultra-wide

### Add a New Model

Add your custom model to the `IMAGE_MODELS` object:

```typescript
export const IMAGE_MODELS: Record<string, ImageModelConfig> = {
  // ... existing models ...
  
  MY_CUSTOM_MODEL: {
    name: 'My Custom Image Model',
    model: 'custom-model-v1',
    aspectRatio: '9:16',
    description: 'My specialized image generation model',
    bestFor: ['Custom use case', 'Specific style']
  },
};
```

Then set it as active:
```typescript
export const ACTIVE_INFOGRAPHIC_MODEL = 'MY_CUSTOM_MODEL';
```

---

## 🎯 Use Case Recommendations

### For Students (Budget-Conscious)
```typescript
export const ACTIVE_INFOGRAPHIC_MODEL = 'GEMINI_FLASH';
```
- Fast generation
- Good quality
- Low cost
- Perfect for daily study notes

### For Teachers/Educators (Quality Matters)
```typescript
export const ACTIVE_INFOGRAPHIC_MODEL = 'GEMINI_PRO';
```
- Higher quality
- Better for presentations
- More detailed diagrams
- Professional output

### For Content Creators (Premium Quality)
```typescript
export const ACTIVE_INFOGRAPHIC_MODEL = 'IMAGEN_3';
```
- Publication-ready
- Photorealistic quality
- Best artistic rendering
- Social media ready

---

## 🔄 Using Different Models for Different Purposes

You can create multiple generation functions for different use cases:

### In `services/geminiService.ts`:

```typescript
// Quick preview infographic (fast)
export const generateQuickInfographic = async (...) => {
  const modelToUse = 'gemini-2.5-flash-image';
  // ... generation logic
};

// High-quality infographic (slow but beautiful)
export const generatePremiumInfographic = async (...) => {
  const modelToUse = 'gemini-2.5-pro-image';
  // ... generation logic
};
```

Then in your UI, offer both options:
```typescript
<button onClick={() => generateQuickInfographic()}>
  Quick Preview
</button>
<button onClick={() => generatePremiumInfographic()}>
  Premium Quality
</button>
```

---

## 🐛 Troubleshooting

### Model Not Found Error
**Problem:** `Error: Model 'xyz' not found`

**Solution:** 
1. Check if you have access to that model in your Gemini API account
2. Verify the model name is spelled correctly
3. Try falling back to `gemini-2.5-flash-image`

### Poor Quality Output
**Problem:** Generated images don't look good

**Solution:**
1. Switch to `GEMINI_PRO` for better quality
2. Improve your prompt in the `generateEducationalInfographic` function
3. Adjust aspect ratio to match your content

### Slow Generation
**Problem:** Takes too long to generate

**Solution:**
1. Use `GEMINI_FLASH` for faster generation
2. Reduce image complexity in the prompt
3. Consider caching frequently generated topics

---

## 📊 Performance Monitoring

The code now logs which model is being used:

```
🎨 Generating infographic using model: gemini-2.5-flash-image
```

Check your browser console to see which model is active.

---

## 🚀 Quick Start Examples

### Example 1: Switch to High Quality
```typescript
// In config/imageModels.ts
export const ACTIVE_INFOGRAPHIC_MODEL = 'GEMINI_PRO';
```

### Example 2: Use Square Format for Instagram
```typescript
// In config/imageModels.ts
GEMINI_FLASH: {
  // ...
  aspectRatio: '1:1',  // Square format
}
```

### Example 3: Test a New Model
```typescript
// In config/imageModels.ts
export const CUSTOM_MODEL_OVERRIDE = 'gemini-3.0-experimental';
```

---

## 💡 Pro Tips

1. **Test Before Deploying**: Always test a new model with a few infographics before switching in production
2. **Monitor Costs**: Higher quality models may cost more per generation
3. **User Preferences**: Consider letting users choose quality level in settings
4. **Fallback Strategy**: Implement fallback to GEMINI_FLASH if premium models fail
5. **Cache Results**: Save generated infographics to avoid regenerating the same content

---

## 📝 Summary

**To change the model, just edit ONE line:**

```typescript
// config/imageModels.ts
export const ACTIVE_INFOGRAPHIC_MODEL = 'GEMINI_PRO'; // ← Change this
```

That's it! The entire app will now use your chosen model for all infographic generation. 🎉
