import { formatDistanceToNowStrict } from "date-fns";

export function formatRelativeDate(iso: string): string {
  return formatDistanceToNowStrict(new Date(iso), { addSuffix: true });
}

