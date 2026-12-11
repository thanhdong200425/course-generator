import jsPDF from "jspdf";
import type { Slide } from "../types/models/slide-deck.model";

export interface ExportableDeck {
  title: string;
  slides: Slide[];
}

const safeFileName = (title: string) =>
  (title.trim() || "slides").replace(/[^\p{L}\p{N}\-_ ]/gu, "").slice(0, 80);

/**
 * Generate and download a PowerPoint (.pptx) deck. Each slide maps to a real
 * PPTX slide with a title, bulleted body, and presenter notes — editable in
 * PowerPoint / Google Slides / Keynote.
 */
export const exportSlidesToPptx = async (
  deck: ExportableDeck,
): Promise<void> => {
  // Dynamic import keeps pptxgenjs out of the main bundle.
  const { default: PptxGenJS } = await import("pptxgenjs");
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";

  deck.slides.forEach((s) => {
    const slide = pptx.addSlide();
    slide.addText(s.title, {
      x: 0.5,
      y: 0.3,
      w: "90%",
      h: 0.9,
      fontSize: 28,
      bold: true,
      color: "1F2937",
    });
    slide.addText(
      s.bullets.map((b) => ({ text: b, options: { bullet: true } })),
      {
        x: 0.7,
        y: 1.4,
        w: "88%",
        h: 5,
        fontSize: 18,
        color: "374151",
        lineSpacingMultiple: 1.2,
        valign: "top",
      },
    );
    if (s.notes) slide.addNotes(s.notes);
  });

  await pptx.writeFile({ fileName: `${safeFileName(deck.title)}.pptx` });
};

/**
 * Generate and download a landscape PDF — one page per slide.
 * Note: jsPDF's built-in fonts have limited Vietnamese diacritic support.
 */
export const exportSlidesToPdf = (deck: ExportableDeck): void => {
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;

  deck.slides.forEach((s, i) => {
    if (i > 0) doc.addPage();

    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    const titleLines = doc.splitTextToSize(s.title, maxWidth);
    doc.text(titleLines, margin, 64);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(14);
    let y = 64 + titleLines.length * 28 + 16;
    s.bullets.forEach((b) => {
      const lines = doc.splitTextToSize(`•  ${b}`, maxWidth - 16);
      doc.text(lines, margin + 16, y);
      y += lines.length * 20 + 6;
    });

    doc.setFontSize(9);
    doc.setTextColor(150);
    doc.text(`${i + 1} / ${deck.slides.length}`, pageWidth - margin, 28, {
      align: "right",
    });
    doc.setTextColor(0);
  });

  doc.save(`${safeFileName(deck.title)}.pdf`);
};
