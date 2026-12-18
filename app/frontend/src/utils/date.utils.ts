import { format, isValid, parseISO } from 'date-fns';

export function formatDateTime(isoValue: string): string {
  const parsed = parseISO(isoValue);
  if (!isValid(parsed)) {
    return isoValue;
  }
  return format(parsed, 'MMM d, yyyy HH:mm:ss');
}

export function formatTraceTimestamp(date: Date = new Date()): string {
  return format(date, 'HH:mm:ss');
}
