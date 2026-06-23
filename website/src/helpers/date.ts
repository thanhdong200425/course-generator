import { formatDistanceToNowStrict } from "date-fns";
import { vi } from "date-fns/locale";
import i18n from "../i18n";

export function formatRelativeDate(iso: string): string {
  const lang = i18n.resolvedLanguage ?? i18n.language;
  return formatDistanceToNowStrict(new Date(iso), {
    addSuffix: true,
    locale: lang?.startsWith("vi") ? vi : undefined,
  });
}

/** Short absolute date (e.g. "Jun 23, 2026" / "23 thg 6, 2026"), localized to the active language. */
export function formatShortDate(iso: string): string {
  const lang = i18n.resolvedLanguage ?? i18n.language;
  return new Date(iso).toLocaleDateString(lang?.startsWith("vi") ? "vi-VN" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
