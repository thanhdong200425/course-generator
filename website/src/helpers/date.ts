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
