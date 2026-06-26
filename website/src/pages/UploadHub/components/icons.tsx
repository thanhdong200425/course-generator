/**
 * Shared inline SVG icons for the UploadHub feature.
 *
 * Each icon is a thin wrapper around an <svg>. `size` sets both width/height;
 * `strokeWidth` and `className` are overridable so the same glyph can be reused
 * at the various weights/sizes the design uses.
 */

interface IconProps {
  size?: number;
  className?: string;
  strokeWidth?: number;
}

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
} as const;

/** Document / file glyph (used for file-type badges and cards). */
export function FileIcon({ size = 20, strokeWidth = 2.5 }: IconProps) {
  return (
    <svg width={size} height={size} {...base} strokeWidth={strokeWidth}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
}

/** Document with an upload arrow (dropzone hero icon). */
export function UploadIcon({ size = 32, strokeWidth = 2.5 }: IconProps) {
  return (
    <svg width={size} height={size} {...base} strokeWidth={strokeWidth}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="12" y1="18" x2="12" y2="12" />
      <polyline points="9 15 12 12 15 15" />
    </svg>
  );
}

/** Checkmark (status badge, "Select all", page tick, "Confirm"). */
export function CheckIcon({ size = 16, strokeWidth = 2.5 }: IconProps) {
  return (
    <svg width={size} height={size} {...base} strokeWidth={strokeWidth}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

/** Horizontal three-dots (card overflow menu trigger). */
export function DotsIcon({ size = 20, strokeWidth = 2, className }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      {...base}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
      <circle cx="5" cy="12" r="1" />
    </svg>
  );
}

/** Trash / delete glyph. */
export function TrashIcon({ size = 16, strokeWidth = 2 }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      {...base}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M3 6h18" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

/** Pencil / edit glyph ("Review & Confirm" hint). */
export function PencilIcon({ size = 12, strokeWidth = 2.5 }: IconProps) {
  return (
    <svg width={size} height={size} {...base} strokeWidth={strokeWidth}>
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

/** Close / X glyph ("Deselect all"). */
export function CloseIcon({ size = 14, strokeWidth = 2.5 }: IconProps) {
  return (
    <svg width={size} height={size} {...base} strokeWidth={strokeWidth}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

/** Magnifier with a plus (thumbnail zoom). */
export function SearchPlusIcon({ size = 16, strokeWidth = 2.5 }: IconProps) {
  return (
    <svg width={size} height={size} {...base} strokeWidth={strokeWidth}>
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
      <line x1="11" y1="8" x2="11" y2="14" />
      <line x1="8" y1="11" x2="14" y2="11" />
    </svg>
  );
}

/** Double chevron pointing right (collapse the settings rail toward the edge). */
export function ChevronsRightIcon({ size = 18, strokeWidth = 2.5 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      {...base}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="13 17 18 12 13 7" />
      <polyline points="6 17 11 12 6 7" />
    </svg>
  );
}

/** Sliders glyph (reopen the generator settings rail). */
export function SlidersIcon({ size = 18, strokeWidth = 2 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      {...base}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="4" y1="21" x2="4" y2="14" />
      <line x1="4" y1="10" x2="4" y2="3" />
      <line x1="12" y1="21" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12" y2="3" />
      <line x1="20" y1="21" x2="20" y2="16" />
      <line x1="20" y1="12" x2="20" y2="3" />
      <line x1="1" y1="14" x2="7" y2="14" />
      <line x1="9" y1="8" x2="15" y2="8" />
      <line x1="17" y1="16" x2="23" y2="16" />
    </svg>
  );
}

/** Sparkle / generate glyph (primary action button). */
export function SparkleIcon({ size = 16, strokeWidth = 2 }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      {...base}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" />
    </svg>
  );
}
