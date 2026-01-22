// Image Notes Generator Service
// Generates beautiful study notes as downloadable images

import html2canvas from 'html2canvas';

export interface NotesImageOptions {
    width?: number;
    height?: number;
    backgroundColor?: string;
    format?: 'png' | 'jpeg';
    quality?: number;
    pages?: 'single' | 'multiple';
}

export interface NotesContent {
    title: string;
    subtitle?: string;
    keyPoints: Array<{
        emoji: string;
        title: string;
        explanation: string;
    }>;
    formulas?: Array<{
        emoji: string;
        name: string;
        formula: string;
        explanation: string;
    }>;
    illustrations?: Array<{
        title: string;
        imageUrl: string;
    }>;
}

export interface ConversationNotesContent {
    sessionInfo: {
        fileName: string;
        pageNumber: number;
        duration: string;
        language: string;
    };
    keyQuestions: string[];
    keyAnswers: Array<{
        question: string;
        answer: string;
    }>;
    topics: string[];
}

class ImageNotesGenerator {
    private defaultOptions: NotesImageOptions = {
        width: 1200,
        height: 1600,
        backgroundColor: '#ffffff',
        format: 'png',
        quality: 1.0,
        pages: 'single'
    };

    // Generate standard notes as image
    async generateNotesImage(
        content: NotesContent,
        options: Partial<NotesImageOptions> = {}
    ): Promise<string[]> {
        const opts = { ...this.defaultOptions, ...options };
        const container = this.createNotesContainer(content, opts);

        document.body.appendChild(container);
        await new Promise(resolve => setTimeout(resolve, 300));

        const images: string[] = [];

        if (opts.pages === 'single') {
            const dataUrl = await this.captureElement(container, opts);
            images.push(dataUrl);
        } else {
            // Multi-page support
            const pages = this.splitIntoPages(container, opts.height!);
            for (const page of pages) {
                const dataUrl = await this.captureElement(page, opts);
                images.push(dataUrl);
            }
        }

        document.body.removeChild(container);
        return images;
    }

    // Generate conversation notes as image
    async generateConversationNotesImage(
        content: ConversationNotesContent,
        options: Partial<NotesImageOptions> = {}
    ): Promise<string[]> {
        const opts = { ...this.defaultOptions, ...options };
        const container = this.createConversationNotesContainer(content, opts);

        document.body.appendChild(container);
        await new Promise(resolve => setTimeout(resolve, 300));

        const dataUrl = await this.captureElement(container, opts);
        document.body.removeChild(container);

        return [dataUrl];
    }

    // Create HTML container for standard notes
    private createNotesContainer(content: NotesContent, opts: NotesImageOptions): HTMLElement {
        const container = document.createElement('div');
        container.style.cssText = `
      position: fixed;
      left: -9999px;
      top: 0;
      width: ${opts.width}px;
      min-height: ${opts.height}px;
      background: ${opts.backgroundColor};
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      padding: 0;
      box-sizing: border-box;
    `;

        container.innerHTML = `
      <div style="width: 100%; min-height: ${opts.height}px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); display: flex; flex-direction: column;">
        <!-- Header -->
        <div style="background: linear-gradient(to right, #4f46e5, #9333ea); color: white; padding: 60px 80px; position: relative; overflow: hidden;">
          <div style="position: absolute; top: -50px; right: -50px; width: 300px; height: 300px; background: rgba(255,255,255,0.1); border-radius: 50%; filter: blur(60px);"></div>
          <div style="position: relative; z-index: 10;">
            <div style="font-size: 14px; font-weight: 800; text-transform: uppercase; letter-spacing: 4px; margin-bottom: 20px; color: #c7d2fe; opacity: 0.9;">
              BEYOND MARKS INTELLIGENCE
            </div>
            <h1 style="font-size: 72px; font-weight: 900; text-transform: uppercase; margin: 0 0 20px 0; line-height: 1.1; text-shadow: 0 4px 20px rgba(0,0,0,0.3);">
              ${content.title}
            </h1>
            ${content.subtitle ? `<p style="font-size: 24px; color: #e0e7ff; margin: 0; font-weight: 500;">${content.subtitle}</p>` : ''}
          </div>
        </div>

        <!-- Content Area -->
        <div style="flex: 1; background: white; padding: 80px;">
          <!-- Core Concepts -->
          <div style="margin-bottom: 60px;">
            <h2 style="font-size: 36px; font-weight: 900; margin-bottom: 40px; text-transform: uppercase; color: #1e293b; border-bottom: 4px solid #4f46e5; padding-bottom: 20px; display: inline-block;">
              📚 CORE CONCEPTS
            </h2>
            <div style="display: grid; gap: 30px;">
              ${content.keyPoints.map(point => `
                <div style="background: linear-gradient(135deg, rgba(79, 70, 229, 0.05) 0%, rgba(147, 51, 234, 0.05) 100%); border-left: 6px solid #4f46e5; border-radius: 16px; padding: 30px; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
                  <div style="display: flex; gap: 24px; align-items: start;">
                    <div style="font-size: 48px; line-height: 1; flex-shrink: 0;">${point.emoji || '💡'}</div>
                    <div style="flex: 1;">
                      <h4 style="font-size: 28px; font-weight: 900; margin: 0 0 16px 0; color: #1e293b;">${point.title}</h4>
                      <div style="font-size: 18px; line-height: 1.8; color: #475569; white-space: pre-wrap;">${this.formatMarkdown(point.explanation)}</div>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          ${content.formulas && content.formulas.length > 0 ? `
          <!-- Formulas -->
          <div style="margin-bottom: 60px;">
            <h2 style="font-size: 36px; font-weight: 900; margin-bottom: 40px; text-transform: uppercase; color: #1e293b; border-bottom: 4px solid #10b981; padding-bottom: 20px; display: inline-block;">
              🔬 KEY FORMULAS
            </h2>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 30px;">
              ${content.formulas.map(formula => `
                <div style="background: linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(5, 150, 105, 0.05) 100%); border: 3px solid rgba(16, 185, 129, 0.3); border-radius: 16px; padding: 30px; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
                  <div style="font-size: 36px; margin-bottom: 16px;">${formula.emoji || '📐'}</div>
                  <h4 style="font-size: 22px; font-weight: 900; margin: 0 0 16px 0; color: #1e293b;">${formula.name}</h4>
                  <div style="background: white; padding: 20px; border-radius: 12px; margin-bottom: 16px; font-family: 'Courier New', monospace; font-size: 20px; font-weight: 700; color: #059669; border: 2px dashed rgba(16, 185, 129, 0.3);">
                    ${formula.formula}
                  </div>
                  <div style="font-size: 16px; line-height: 1.6; color: #475569;">${formula.explanation}</div>
                </div>
              `).join('')}
            </div>
          </div>
          ` : ''}

          ${content.illustrations && content.illustrations.length > 0 ? `
          <!-- Illustrations -->
          <div>
            <h2 style="font-size: 36px; font-weight: 900; margin-bottom: 40px; text-transform: uppercase; color: #1e293b; border-bottom: 4px solid #f59e0b; padding-bottom: 20px; display: inline-block;">
              🎨 VISUAL AIDS
            </h2>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 30px;">
              ${content.illustrations.map(illust => `
                <div style="background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 8px 30px rgba(0,0,0,0.12); border: 3px solid rgba(245, 158, 11, 0.3);">
                  <img src="${illust.imageUrl}" style="width: 100%; height: 300px; object-fit: cover;" alt="${illust.title}" />
                  <div style="padding: 20px; background: linear-gradient(135deg, rgba(245, 158, 11, 0.05) 0%, rgba(251, 191, 36, 0.05) 100%);">
                    <h5 style="font-size: 18px; font-weight: 800; margin: 0; color: #1e293b;">${illust.title}</h5>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
          ` : ''}
        </div>

        <!-- Footer -->
        <div style="background: linear-gradient(to right, #1e293b, #0f172a); color: white; padding: 30px 80px; display: flex; justify-content: space-between; align-items: center;">
          <div style="font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; opacity: 0.8;">
            AI-Powered Study Notes
          </div>
          <div style="font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; opacity: 0.8;">
            © ${new Date().getFullYear()} Beyond Marks AI
          </div>
        </div>
      </div>
    `;

        return container;
    }

    // Create HTML container for conversation notes
    private createConversationNotesContainer(content: ConversationNotesContent, opts: NotesImageOptions): HTMLElement {
        const container = document.createElement('div');
        container.style.cssText = `
      position: fixed;
      left: -9999px;
      top: 0;
      width: ${opts.width}px;
      min-height: ${opts.height}px;
      background: ${opts.backgroundColor};
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      padding: 0;
      box-sizing: border-box;
    `;

        container.innerHTML = `
      <div style="width: 100%; min-height: ${opts.height}px; background: white; display: flex; flex-direction: column;">
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 60px 80px; position: relative; overflow: hidden;">
          <div style="position: absolute; top: -100px; right: -100px; width: 400px; height: 400px; background: rgba(255,255,255,0.1); border-radius: 50%; filter: blur(80px);"></div>
          <div style="position: relative; z-index: 10;">
            <div style="font-size: 14px; font-weight: 800; text-transform: uppercase; letter-spacing: 4px; margin-bottom: 20px; opacity: 0.9;">
              🎓 LIVE TUTOR SESSION NOTES
            </div>
            <h1 style="font-size: 64px; font-weight: 900; margin: 0 0 20px 0; line-height: 1.1; text-shadow: 0 4px 20px rgba(0,0,0,0.3);">
              Session Summary
            </h1>
            <div style="display: flex; gap: 40px; margin-top: 30px; font-size: 16px; font-weight: 600;">
              <div>📄 ${content.sessionInfo.fileName}</div>
              <div>📖 Page ${content.sessionInfo.pageNumber}</div>
              <div>⏱️ ${content.sessionInfo.duration}</div>
              <div>🌐 ${content.sessionInfo.language}</div>
            </div>
          </div>
        </div>

        <!-- Content Area -->
        <div style="flex: 1; padding: 80px; background: linear-gradient(to bottom, #f8fafc 0%, #ffffff 100%);">
          <!-- Topics Covered -->
          ${content.topics.length > 0 ? `
          <div style="margin-bottom: 60px;">
            <h2 style="font-size: 32px; font-weight: 900; margin-bottom: 30px; color: #1e293b; display: flex; align-items: center; gap: 16px;">
              <span style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; width: 50px; height: 50px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 24px;">📚</span>
              TOPICS COVERED
            </h2>
            <div style="display: flex; flex-wrap: wrap; gap: 16px;">
              ${content.topics.map(topic => `
                <div style="background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%); border: 2px solid rgba(102, 126, 234, 0.3); padding: 16px 28px; border-radius: 50px; font-size: 18px; font-weight: 700; color: #4c1d95;">
                  ${topic}
                </div>
              `).join('')}
            </div>
          </div>
          ` : ''}

          <!-- Key Questions -->
          ${content.keyQuestions.length > 0 ? `
          <div style="margin-bottom: 60px;">
            <h2 style="font-size: 32px; font-weight: 900; margin-bottom: 30px; color: #1e293b; display: flex; align-items: center; gap: 16px;">
              <span style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; width: 50px; height: 50px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 24px;">❓</span>
              KEY QUESTIONS ASKED
            </h2>
            <div style="display: grid; gap: 20px;">
              ${content.keyQuestions.map((question, idx) => `
                <div style="background: white; border-left: 5px solid #f59e0b; border-radius: 12px; padding: 24px 30px; box-shadow: 0 4px 15px rgba(0,0,0,0.08);">
                  <div style="font-size: 16px; font-weight: 900; color: #f59e0b; margin-bottom: 12px;">QUESTION ${idx + 1}</div>
                  <div style="font-size: 20px; line-height: 1.6; color: #1e293b; font-weight: 600;">${question}</div>
                </div>
              `).join('')}
            </div>
          </div>
          ` : ''}

          <!-- Q&A Pairs -->
          ${content.keyAnswers.length > 0 ? `
          <div>
            <h2 style="font-size: 32px; font-weight: 900; margin-bottom: 30px; color: #1e293b; display: flex; align-items: center; gap: 16px;">
              <span style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; width: 50px; height: 50px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 24px;">💡</span>
              QUESTIONS & ANSWERS
            </h2>
            <div style="display: grid; gap: 40px;">
              ${content.keyAnswers.map((qa, idx) => `
                <div style="background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 8px 30px rgba(0,0,0,0.1); border: 2px solid rgba(16, 185, 129, 0.2);">
                  <div style="background: linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(5, 150, 105, 0.1) 100%); padding: 24px 30px; border-bottom: 2px solid rgba(16, 185, 129, 0.2);">
                    <div style="font-size: 14px; font-weight: 900; color: #059669; margin-bottom: 12px; letter-spacing: 1px;">Q${idx + 1}</div>
                    <div style="font-size: 20px; line-height: 1.6; color: #1e293b; font-weight: 700;">${qa.question}</div>
                  </div>
                  <div style="padding: 30px; background: white;">
                    <div style="font-size: 14px; font-weight: 900; color: #10b981; margin-bottom: 12px; letter-spacing: 1px;">ANSWER</div>
                    <div style="font-size: 18px; line-height: 1.8; color: #475569;">${this.formatMarkdown(qa.answer)}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
          ` : ''}
        </div>

        <!-- Footer -->
        <div style="background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); color: white; padding: 30px 80px; display: flex; justify-content: space-between; align-items: center;">
          <div style="font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; opacity: 0.8;">
            🤖 AI Live Tutor Session
          </div>
          <div style="font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; opacity: 0.8;">
            © ${new Date().getFullYear()} Beyond Marks AI
          </div>
        </div>
      </div>
    `;

        return container;
    }

    // Capture element as image
    private async captureElement(element: HTMLElement, opts: NotesImageOptions): Promise<string> {
        const canvas = await html2canvas(element, {
            scale: 2,
            useCORS: true,
            backgroundColor: opts.backgroundColor,
            logging: false,
            width: opts.width,
            windowWidth: opts.width,
            windowHeight: opts.height
        });

        return canvas.toDataURL(`image/${opts.format}`, opts.quality);
    }

    // Split content into multiple pages (for future enhancement)
    private splitIntoPages(container: HTMLElement, pageHeight: number): HTMLElement[] {
        // Simple implementation - can be enhanced
        return [container];
    }

    // Format markdown-like text to HTML
    private formatMarkdown(text: string): string {
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/`(.*?)`/g, '<code style="background: #f1f5f9; padding: 4px 8px; border-radius: 6px; font-family: monospace; font-size: 0.9em;">$1</code>')
            .replace(/\n/g, '<br>');
    }

    // Download image
    downloadImage(dataUrl: string, filename: string) {
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    // Download multiple images as zip (requires additional library)
    async downloadImagesAsZip(dataUrls: string[], baseFilename: string) {
        // For now, download individually
        dataUrls.forEach((dataUrl, index) => {
            const filename = dataUrls.length > 1
                ? `${baseFilename}_page_${index + 1}.png`
                : `${baseFilename}.png`;
            this.downloadImage(dataUrl, filename);
        });
    }
}

export const imageNotesGenerator = new ImageNotesGenerator();
