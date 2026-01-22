# 🎨 Image Model Quick Reference Card

## 🚀 Quick Change (30 seconds)

**File:** `config/imageModels.ts`  
**Line:** 48

```typescript
export const ACTIVE_INFOGRAPHIC_MODEL = 'GEMINI_FLASH'; // ← Change this
```

---

## 📋 Model Options

| Option | Change To | Result |
|--------|-----------|--------|
| **Fast** | `'GEMINI_FLASH'` | ⚡ Quick generation, good quality |
| **Quality** | `'GEMINI_PRO'` | ⭐ Slower but better quality |
| **Premium** | `'IMAGEN_3'` | 💎 Best quality (if available) |

---

## 🎯 Common Scenarios

### Scenario 1: "Generation is too slow"
```typescript
export const ACTIVE_INFOGRAPHIC_MODEL = 'GEMINI_FLASH';
```

### Scenario 2: "I need better quality"
```typescript
export const ACTIVE_INFOGRAPHIC_MODEL = 'GEMINI_PRO';
```

### Scenario 3: "I want to test a new model"
```typescript
export const CUSTOM_MODEL_OVERRIDE = 'your-model-name';
```

---

## 🔧 Advanced: Change Aspect Ratio

**File:** `config/imageModels.ts`  
**Lines:** 14-24

```typescript
GEMINI_FLASH: {
  // ...
  aspectRatio: '9:16',  // ← Change this
}
```

**Options:**
- `'9:16'` - Mobile portrait (default)
- `'1:1'` - Square (Instagram)
- `'16:9'` - Landscape
- `'9:21'` - Story format

---

## ✅ Verification

After changing, check browser console for:
```
🎨 Generating infographic using model: [your-model-name]
```

---

## 📞 Need Help?

See full guide: `HOW_TO_CHANGE_IMAGE_MODEL.md`
