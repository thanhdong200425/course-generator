import type { QuestionSourceRef } from "@/types/models/question-source.model";

export interface QuestionPageRange {
  start: number;
  end: number;
}

/** Collapse every whitespace run to one space, then trim. */
export function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

/**
 * True when the stem or the options (in order) differ after whitespace is collapsed.
 * The correct answer and the explanation are not compared.
 */
export function isQuestionEdited(
  current: { question: string; options: string[] },
  original: { question: string; options: string[] },
): boolean {
  if (normalizeWhitespace(current.question ?? "") !== normalizeWhitespace(original.question ?? "")) return true;
  const currentOptions = current.options ?? [];
  const originalOptions = original.options ?? [];
  if (currentOptions.length !== originalOptions.length) return true;
  return currentOptions.some(
    (option, index) => normalizeWhitespace(option ?? "") !== normalizeWhitespace(originalOptions[index] ?? ""),
  );
}

/**
 * Page span for the UI to translate ("Page 4" / "Pages 4–5").
 * Null when `pageStart` is null (old chunks). A missing `pageEnd` is a single page.
 */
export function formatPageRange(ref: Pick<QuestionSourceRef, "pageStart" | "pageEnd">): QuestionPageRange | null {
  if (ref.pageStart == null) return null;
  return { start: ref.pageStart, end: ref.pageEnd ?? ref.pageStart };
}

interface OriginalSpan {
  start: number;
  end: number;
}

function isWhitespace(char: string): boolean {
  return char !== "" && /\s/.test(char);
}

/**
 * Walk `original` the same way `normalizeWhitespace` does.
 * Each normalized character remembers the original slice it came from.
 * A collapsed space covers the whole whitespace run, so a highlight includes it.
 */
function normalizedSpans(original: string): { text: string; spans: OriginalSpan[] } {
  const spans: OriginalSpan[] = [];
  let index = 0;

  while (isWhitespace(original.charAt(index))) index += 1;

  let text = "";
  while (index < original.length) {
    if (isWhitespace(original.charAt(index))) {
      const start = index;
      while (isWhitespace(original.charAt(index))) index += 1;
      // Trailing whitespace is trimmed, same as normalizeWhitespace.
      if (index >= original.length) break;
      text += " ";
      spans.push({ start, end: index });
    } else {
      const start = index;
      text += original.charAt(index);
      index += 1;
      spans.push({ start, end: index });
    }
  }

  return { text, spans };
}

/**
 * Indexes into the original `content` where `quote` occurs.
 * Both sides are whitespace-normalized. The match is case-sensitive.
 * Returns null when there is no quote or it is not in the chunk.
 */
export function getQuoteHighlightRange(
  content: string,
  quote: string | undefined | null,
): { start: number; end: number } | null {
  if (!quote) return null;
  const normalizedQuote = normalizeWhitespace(quote);
  if (!normalizedQuote) return null;

  const { text, spans } = normalizedSpans(content);
  const at = text.indexOf(normalizedQuote);
  if (at < 0) return null;

  const startSpan = spans[at];
  const endSpan = spans[at + normalizedQuote.length - 1];
  if (!startSpan || !endSpan) return null;
  return { start: startSpan.start, end: endSpan.end };
}
