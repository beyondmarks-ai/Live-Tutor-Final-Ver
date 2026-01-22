import jsPDF from 'jspdf';

interface NoteSection {
    heading: string;
    points: string[];
    imagePrompt?: string;
}

interface PageNotes {
    pageNumber: number;
    title: string;
    sections: NoteSection[];
    examples: string[];
    keyTakeaways: string[];
}

export async function generateNotesPDF(
    notesData: PageNotes,
    images: string[]
): Promise<Blob> {
    console.log('📄 Creating PDF...');

    const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
    });

    let y = 20; // Current Y position
    const pageWidth = 210; // A4 width in mm
    const margin = 20;
    const contentWidth = pageWidth - (margin * 2);

    // Helper function to add text with word wrap
    const addText = (text: string, fontSize: number, isBold: boolean = false) => {
        pdf.setFontSize(fontSize);
        pdf.setFont('helvetica', isBold ? 'bold' : 'normal');

        const lines = pdf.splitTextToSize(text, contentWidth);
        lines.forEach((line: string) => {
            if (y > 270) { // New page if needed
                pdf.addPage();
                y = 20;
            }
            pdf.text(line, margin, y);
            y += fontSize * 0.5;
        });
        y += 3; // Extra spacing
    };

    // Title
    pdf.setFillColor(99, 102, 241); // Indigo
    pdf.rect(0, 0, pageWidth, 40, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(24);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`📚 ${notesData.title}`, margin, 25);
    pdf.setFontSize(12);
    pdf.text(`Page ${notesData.pageNumber}`, margin, 33);

    y = 50;
    pdf.setTextColor(0, 0, 0);

    // Sections
    let imageIndex = 0;
    notesData.sections.forEach((section, sectionIdx) => {
        // Section heading
        pdf.setFillColor(240, 240, 255);
        pdf.rect(margin - 5, y - 5, contentWidth + 10, 12, 'F');
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(67, 56, 202); // Indigo
        pdf.text(section.heading, margin, y + 3);
        y += 15;
        pdf.setTextColor(0, 0, 0);

        // Points
        section.points.forEach(point => {
            pdf.setFontSize(11);
            pdf.setFont('helvetica', 'normal');
            const lines = pdf.splitTextToSize(point, contentWidth - 10);
            lines.forEach((line: string) => {
                if (y > 270) {
                    pdf.addPage();
                    y = 20;
                }
                pdf.text(line, margin + 5, y);
                y += 5;
            });
            y += 2;
        });

        // Add image if available
        if (section.imagePrompt && images[imageIndex]) {
            y += 5;
            if (y > 200) {
                pdf.addPage();
                y = 20;
            }

            try {
                // Add image (assuming base64)
                pdf.addImage(images[imageIndex], 'PNG', margin, y, contentWidth, 60);
                y += 65;
            } catch (error) {
                console.error('Error adding image:', error);
            }

            imageIndex++;
        }

        y += 8;
    });

    // Examples
    if (notesData.examples.length > 0) {
        if (y > 250) {
            pdf.addPage();
            y = 20;
        }

        pdf.setFillColor(254, 243, 199); // Yellow tint
        pdf.rect(margin - 5, y - 5, contentWidth + 10, 10, 'F');
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(180, 83, 9); // Orange
        pdf.text('✨ Real-Life Examples', margin, y + 2);
        y += 12;
        pdf.setTextColor(0, 0, 0);

        notesData.examples.forEach(example => {
            pdf.setFontSize(11);
            pdf.setFont('helvetica', 'normal');
            const lines = pdf.splitTextToSize(example, contentWidth - 10);
            lines.forEach((line: string) => {
                if (y > 270) {
                    pdf.addPage();
                    y = 20;
                }
                pdf.text(line, margin + 5, y);
                y += 5;
            });
            y += 2;
        });
        y += 8;
    }

    // Key Takeaways
    if (notesData.keyTakeaways.length > 0) {
        if (y > 250) {
            pdf.addPage();
            y = 20;
        }

        pdf.setFillColor(254, 202, 202); // Red tint
        pdf.rect(margin - 5, y - 5, contentWidth + 10, 10, 'F');
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(185, 28, 28); // Red
        pdf.text('⚡ Key Takeaways', margin, y + 2);
        y += 12;
        pdf.setTextColor(0, 0, 0);

        notesData.keyTakeaways.forEach(takeaway => {
            pdf.setFontSize(11);
            pdf.setFont('helvetica', 'bold');
            const lines = pdf.splitTextToSize(takeaway, contentWidth - 10);
            lines.forEach((line: string) => {
                if (y > 270) {
                    pdf.addPage();
                    y = 20;
                }
                pdf.text(line, margin + 5, y);
                y += 5;
            });
            y += 2;
        });
    }

    // Footer
    const pageCount = pdf.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setTextColor(150, 150, 150);
        pdf.text(
            `Generated by Study Buddy AI | Page ${i} of ${pageCount}`,
            pageWidth / 2,
            287,
            { align: 'center' }
        );
    }

    console.log('✅ PDF created successfully');
    return pdf.output('blob');
}
