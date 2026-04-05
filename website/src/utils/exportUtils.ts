import { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel } from 'docx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import type { Exam } from '../types';

/**
 * Generate and download a DOCX file for the given exam.
 */
export const exportToDocx = async (exam: Exam): Promise<void> => {
  if (!exam.questions || exam.questions.length === 0) return;

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          // Header
          new Paragraph({
            text: exam.title.toUpperCase(),
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
          }),
          new Paragraph({
            text: `Môn học: ${exam.subject} | Số câu: ${exam.questions.length}`,
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),

          // Questions
          ...exam.questions.flatMap((q, index) => [
            new Paragraph({
              children: [
                new TextRun({
                  text: `Câu ${index + 1}: `,
                  bold: true,
                }),
                new TextRun(q.stem),
              ],
              spacing: { before: 200, after: 100 },
            }),
            ...q.choices.map((choice, choiceIdx) => {
              const label = String.fromCharCode(65 + choiceIdx); // A, B, C, D
              const isCorrect = choice === q.answer;
              
              return new Paragraph({
                children: [
                  new TextRun({
                    text: `${label}. `,
                    bold: isCorrect,
                  }),
                  new TextRun({
                    text: choice,
                    bold: isCorrect,
                  }),
                ],
                indent: { left: 720 },
                spacing: { after: 50 },
              });
            }),
          ]),

          // Answer Key Title
          new Paragraph({
            text: 'DÁP ÁN VÀ GIẢI THÍCH',
            heading: HeadingLevel.HEADING_2,
            alignment: AlignmentType.CENTER,
            spacing: { before: 800, after: 200 },
          }),

          // Answer Key Content
          ...exam.questions.map((q, index) => (
            new Paragraph({
              children: [
                new TextRun({
                  text: `Câu ${index + 1}: `,
                  bold: true,
                }),
                new TextRun({
                  text: `Đáp án: ${q.answer}`,
                  color: '0056D2',
                }),
                new TextRun({
                  text: `\nGiải thích: ${q.explanation || 'Không có giải thích.'}`,
                  italics: true,
                }),
              ],
              spacing: { after: 200 },
            })
          )),
        ],
      },
    ],
  });

  const chapterNos = (exam.chapters || []).map((c) => {
    const m = c.match(/Chương\s*(\d+)/i);
    return m ? m[1] : c;
  }).join(", ");
  
  const filename = `${exam.subject} - Lớp ${exam.grade || ''} - Chương ${chapterNos}`;

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${filename}.docx`);
};


export const exportToPdf = async (exam: Exam): Promise<void> => {
  if (!exam.questions || exam.questions.length === 0) return;

  const html2canvas = (await import('html2canvas-pro')).default;
  const pdf = new jsPDF('p', 'mm', 'a4');
  
  // PDF Layout Config
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pdfWidth - margin * 2;
  let currY = margin;

  // Helper to add canvas to PDF with paging logic
  const addElementToPdf = async (element: HTMLElement, spacing: number = 10) => {
    // Clone to hide specific sub-elements during capture
    const clone = element.cloneNode(true) as HTMLElement;
    clone.style.position = 'fixed';
    clone.style.left = '-9999px';
    clone.style.top = '0';
    clone.style.width = `${element.offsetWidth}px`;
    clone.style.background = 'white';
    
    // Hide UI noise and unwanted labels in the clone
    const toHide = [
      '#results-actions',
      '#step-indicator-container',
      '#results-label', // Hide "KẾT QUẢ KHỞI TẠO"
      '.question-actions',
      '.question-badges', 
      'button',
      '[title="Di chuyển lên"]',
      '[title="Di chuyển xuống"]'
    ];
    toHide.forEach(sel => {
      clone.querySelectorAll(sel).forEach((el: any) => el.style.display = 'none');
    });

    // Reduce font sizes for header elements in the clone
    if (element.id === 'results-title-section') {
      const title = clone.querySelector('h2') as HTMLElement;
      if (title) title.style.fontSize = '22px';
      
      const meta = clone.querySelector('#results-meta') as HTMLElement;
      if (meta) meta.style.fontSize = '12px';
    }

    document.body.appendChild(clone);

    try {
      const canvas = await html2canvas(clone, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
      });

      const imgData = canvas.toDataURL('image/png');
      const imgHeight = (canvas.height * contentWidth) / canvas.width;

      // Check for page overflow
      if (currY + imgHeight > pdfHeight - margin) {
        pdf.addPage();
        currY = margin;
      }

      pdf.addImage(imgData, 'PNG', margin, currY, contentWidth, imgHeight);
      currY += imgHeight + spacing;
    } finally {
      document.body.removeChild(clone);
    }
  };

  // 1. Render Header
  const header = document.getElementById('results-title-section');
  if (header) {
    await addElementToPdf(header, 15);
  }

  // 2. Render Each Question Card
  const cards = document.querySelectorAll('.question-card');
  for (const card of Array.from(cards)) {
    await addElementToPdf(card as HTMLElement, 8);
  }

  // Save with dynamic filename: môn - lớp - chương
  const chapterNos = (exam.chapters || []).map((c) => {
    const m = c.match(/Chương\s*(\d+)/i);
    return m ? m[1] : c;
  }).join(", ");
  
  const filename = `${exam.subject} - Lớp ${exam.grade || ''} - Chương ${chapterNos}`;
  pdf.save(`${filename}.pdf`);
};
