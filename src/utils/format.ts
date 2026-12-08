/** "17:05" from the server as "5:05 PM". Anything else is shown as it is. */
export function formatTime(value: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value);
  if (!match) return value;
  const hours = Number(match[1]);
  return `${hours % 12 || 12}:${match[2]} ${hours < 12 ? 'AM' : 'PM'}`;
}

/** "2026-12-08" as a short date in the tablet's language. */
export function formatDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) return value;
  return new Date(year, month - 1, day).toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/** "8:00 AM - 9:00 AM", or '' when no hours are set. */
export function formatHours(start: string, end: string) {
  return start || end ? `${formatTime(start) || '?'} - ${formatTime(end) || '?'}` : '';
}
