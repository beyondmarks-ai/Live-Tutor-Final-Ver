# 📚 StudyBuddy AI - Your Ultimate AI Learning Assistant

**StudyBuddy AI** is a next-generation education platform that combines the power of **Gemini 2.0 Flash**, **OpenAI GPT-4**, and **Live Audio/Video Analysis** to provide a truly interactive and personalized learning experience.

![Project Banner](https://via.placeholder.com/1200x400?text=StudyBuddy+AI+Learning+Platform)

## 🚀 Key Features

### 🧠 Socratic Learning AI
- **Deep Understanding**: Does not just give answers. It guides you to the solution using the Socratic method.
- **Interactive Dialogue**: Engages in deep, meaningful conversations to build critical thinking.

### 🎥 Live Tutor (Multimodal)
- **Real-time Interaction**: Talk to the AI naturally.
- **Visual Analysis**: Shows you diagrams, visualizes concepts, and "sees" what you're working on via camera or screen share.
- **Audio Intelligence**: Powered by Gemini 2.0 Native Audio for ultra-low latency conversations.

### 📚 Comprehensive Digital Library
- **Intelligent Organization**: Browse nicely structured Classes, Subjects, and Books.
- **Chapter-wise Breakdown**: Support for multi-chapter books.
- **Interactive Reader**: Built-in PDF viewer with zoom, navigation, and seamless Live Tutor integration.

### 📝 Smart Notes Generation
- **Professional Notes**: Generates beautifully formatted, exam-ready PDF notes.
- **Visuals Included**: Automatically illustrative diagrams for complex topics.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Vite
- **AI Models**: Google Gemini 2.0 Flash (Multimodal), OpenAI GPT-4
- **Backend/Storage**: Firebase Firestore (Database), Firebase Storage (Files)
- **Styling**: Tailwind CSS, Lucide Icons
- **PDF Processing**: PDF.js, JSPDF, HTML2Canvas

---

## 📦 Installation & Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/studybuddy-ai.git
   cd studybuddy-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment**
   Create a `.env.local` file in the root directory and add your keys:
   ```env
   VITE_GEMINI_API_KEY=your_gemini_api_key
   VITE_OPENAI_API_KEY=your_openai_api_key
   # Add your Firebase configuration keys here
   ```

4. **Run the Development Server**
   ```bash
   npm run dev
   ```

---

## 🚀 Deployment

To build the project for production:

```bash
npm run build
```

The output will be in the `dist/` directory, ready to be deployed to Vercel, Netlify, or Firebase Hosting.

---

## 📄 License

This project is licensed under the MIT License.

<!-- beyond-marks-credit:start -->
---
### Built by Beyond Marks AI Academy

Developed by **Rakesh Kumar** at [Beyond Marks AI Academy](https://beyondmarks.ai).
<!-- beyond-marks-credit:end -->
