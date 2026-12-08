import { useEffect, useState } from 'react';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** Asia/Manila is UTC+8 all year. */
const MANILA_MS = 8 * 60 * 60 * 1000;

/** The server's time in milliseconds, updated every second. */
export function useServerNow(offset: number) {
  const [local, setLocal] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setLocal(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return local + offset;
}

export function manilaClock(now: number) {
  const at = new Date(now + MANILA_MS);
  const hours = at.getUTCHours();
  const two = (n: number) => String(n).padStart(2, '0');
  return {
    time: `${hours % 12 || 12}:${two(at.getUTCMinutes())}:${two(at.getUTCSeconds())}`,
    period: hours < 12 ? 'AM' : 'PM',
    date: `${DAYS[at.getUTCDay()]}, ${MONTHS[at.getUTCMonth()]} ${at.getUTCDate()}, ${at.getUTCFullYear()}`,
  };
}
