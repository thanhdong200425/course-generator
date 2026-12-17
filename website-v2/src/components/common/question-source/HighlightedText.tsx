interface Props {
  text: string
  /** Indexes into `text`. Null renders the text with nothing marked. */
  range: { start: number; end: number } | null
}

function isUsableRange(text: string, range: { start: number; end: number } | null): range is { start: number; end: number } {
  return range != null && range.start >= 0 && range.end <= text.length && range.start < range.end
}

/**
 * Chunk text with the cited quote marked.
 * Colors are inline token variables: the browser's default `<mark>` yellow is not in a
 * Tailwind layer, so a utility class would lose to it.
 */
export function HighlightedText({ text, range }: Props) {
  if (!isUsableRange(text, range)) return text

  return (
    <>
      {text.slice(0, range.start)}
      <mark
        className="box-decoration-clone rounded-sm px-0.5"
        style={{ backgroundColor: "var(--warning-soft)", color: "var(--foreground)" }}
      >
        {text.slice(range.start, range.end)}
      </mark>
      {text.slice(range.end)}
    </>
  )
}
