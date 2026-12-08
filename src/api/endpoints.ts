import { get, post } from './client';
import type { AttendanceRecord, AttendanceType, Student, TabletState, Teacher } from './types';

/** Send the old token when changing teacher; the server disconnects it after success. */
export const setupTablet = (code: string, oldToken?: string) =>
  post<{ tabletToken: string; teacher: Teacher; state: TabletState }>('/api/tablet/setup', {
    body: { code },
    token: oldToken,
  });

export const fetchState = (token: string) => get<TabletState>('/api/tablet/state', { token });

export const identifyStudent = (token: string, classId: string, code: string) =>
  post<{ student: Student; studentToken: string }>('/api/tablet/identify', {
    body: { classId, code },
    token,
  });

export type CheckIn = { classId: string; type: AttendanceType; photo: string } & (
  | { studentId: string; password: string }
  | { studentToken: string }
);

export const submitAttendance = (token: string, body: CheckIn) =>
  post<{ record: AttendanceRecord; student: { id: string; name: string } }>(
    '/api/tablet/attendance',
    { body, token },
  );
