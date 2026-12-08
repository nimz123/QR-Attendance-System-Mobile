/** Which of today's classes to show and what it allows. No React here. */
import type { TodayClass } from '@/api/types';

export const subjectName = (cls: { subject: { name: string } | null }) =>
  cls.subject?.name ?? 'No subject';

/** Classes whose check-in window includes this moment, "No class" ones included. */
export const classesNow = (classes: TodayClass[], now: number) =>
  classes.filter((c) => Date.parse(c.opensAt) <= now && now < Date.parse(c.closesAt));

/** The student's own choice, else the server's current class, else the first one held. */
export function pickClass(open: TodayClass[], chosenId: string | null, currentId: string | null) {
  return (
    open.find((c) => c.id === chosenId) ??
    open.find((c) => c.id === currentId) ??
    open.find((c) => !c.noClass) ??
    open[0]
  );
}

export const canTimeIn = (cls: TodayClass, now: number) => now <= Date.parse(cls.timeInClosesAt);
