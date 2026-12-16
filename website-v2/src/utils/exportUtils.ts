import { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel } from 'docx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import type { Exam, GeneratedExam, Question } from '../types';

/* -------------------------------------------------------------------------- */
/* Exam-model exports (examItems[].question shape — used by ExamDetail screen) */
/* -------------------------------------------------------------------------- */

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

/** Build a filesystem-safe filename from the exam title. */
const buildExamFilename = (exam: Exam): string => {
  const base = (exam.title || 'exam').trim().replace(/[\\/:*?"<>|]+/g, '-');
  return base || 'exam';
};

/**
 * Resolve a question's correct answer (which may be stored as a letter like
 * "A" or as the full option text) into a consistent label + display string.
 */
const resolveCorrectOption = (q: Question): { label: string; full: string } => {
  const options = [q.optionA, q.optionB, q.optionC, q.optionD];
  const answer = (q.correctAnswer ?? '').trim();

  const letterIdx = OPTION_LETTERS.indexOf(
    answer.toUpperCase() as (typeof OPTION_LETTERS)[number],
  );
  if (letterIdx >= 0 && options[letterIdx]) {
    return { label: OPTION_LETTERS[letterIdx], full: `${OPTION_LETTERS[letterIdx]}. ${options[letterIdx]}` };
  }

  const textIdx = options.findIndex((o) => o && o === answer);
  if (textIdx >= 0) {
    return { label: OPTION_LETTERS[textIdx], full: `${OPTION_LETTERS[textIdx]}. ${options[textIdx]}` };
  }

  return { label: answer, full: answer };
};

/**
 * Generate and download a DOCX file for an Exam in the current model shape
 * (`exam.examItems[].question`). Built purely from data — no DOM dependency.
 */
export const exportExamModelToDocx = async (exam: Exam): Promise<void> => {
  const questions = exam.examItems?.map((item) => item.question) ?? [];
  if (questions.length === 0) return;

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            text: exam.title.toUpperCase(),
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
          }),
          new Paragraph({
            text: `Số câu: ${questions.length}`,
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),

          // Questions
          ...questions.flatMap((q, index) => {
            const options = [q.optionA, q.optionB, q.optionC, q.optionD];
            const correct = resolveCorrectOption(q);
            const optionParas = options
              .map((choice, i) => ({ choice, label: OPTION_LETTERS[i] }))
              .filter((o) => o.choice)
              .map(
                (o) =>
                  new Paragraph({
                    children: [
                      new TextRun({ text: `${o.label}. `, bold: o.label === correct.label }),
                      new TextRun({ text: o.choice, bold: o.label === correct.label }),
                    ],
                    indent: { left: 720 },
                    spacing: { after: 50 },
                  }),
              );

            return [
              new Paragraph({
                children: [
                  new TextRun({ text: `Câu ${index + 1}: `, bold: true }),
                  new TextRun(q.name),
                ],
                spacing: { before: 200, after: 100 },
              }),
              ...optionParas,
            ];
          }),

          // Answer key
          new Paragraph({
            text: 'ĐÁP ÁN VÀ GIẢI THÍCH',
            heading: HeadingLevel.HEADING_2,
            alignment: AlignmentType.CENTER,
            spacing: { before: 800, after: 200 },
          }),
          ...questions.map((q, index) => {
            const { full } = resolveCorrectOption(q);
            return new Paragraph({
              children: [
                new TextRun({ text: `Câu ${index + 1}: `, bold: true }),
                new TextRun({ text: `Đáp án: ${full}`, color: '0056D2' }),
                new TextRun({
                  text: `\nGiải thích: ${q.explanation || 'Không có giải thích.'}`,
                  italics: true,
                }),
              ],
              spacing: { after: 200 },
            });
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${buildExamFilename(exam)}.docx`);
};

/**
 * Generate and download a PDF by screenshotting already-rendered DOM elements
 * (an optional header element + each question card). Preserves Vietnamese text
 * and the on-screen styling. Buttons inside the captured nodes are hidden.
 */
export const exportExamCardsToPdf = async (
  exam: Exam,
  header: HTMLElement | null,
  cards: HTMLElement[],
): Promise<void> => {
  if (cards.length === 0) return;

  const html2canvas = (await import('html2canvas-pro')).default;
  const pdf = new jsPDF('p', 'mm', 'a4');

  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pdfWidth - margin * 2;
  let currY = margin;

  const addElementToPdf = async (element: HTMLElement, spacing = 10) => {
    const clone = element.cloneNode(true) as HTMLElement;
    clone.style.position = 'fixed';
    clone.style.left = '-9999px';
    clone.style.top = '0';
    clone.style.width = `${element.offsetWidth}px`;
    clone.style.background = 'white';

    // Hide interactive controls (edit / share / regenerate / expand buttons).
    clone.querySelectorAll('button').forEach((el) => {
      (el as HTMLElement).style.display = 'none';
    });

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

  if (header) await addElementToPdf(header, 12);
  for (const card of cards) {
    await addElementToPdf(card, 8);
  }

  pdf.save(`${buildExamFilename(exam)}.pdf`);
};

/* -------------------------------------------------------------------------- */
/* Legacy wizard/Results exports (old exam shape)                              */
/* -------------------------------------------------------------------------- */

/**
 * Generate and download a DOCX file for the given exam.
 */
export const exportToDocx = async (exam: GeneratedExam): Promise<void> => {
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


export const exportToPdf = async (exam: GeneratedExam): Promise<void> => {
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
      clone.querySelectorAll<HTMLElement>(sel).forEach((el) => { el.style.display = 'none'; });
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
