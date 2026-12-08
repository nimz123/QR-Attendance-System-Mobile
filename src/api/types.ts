export type AttendanceType = 'In' | 'Out';
export type AttendanceStatus = 'Present' | 'Late' | 'Absent' | 'Pending Approval';

type Named = { id: string; name: string };

export type Teacher = Named & { photo: string };
export type Student = Named & { studentCode: string };

type ClassInfo = {
  id: string;
  subject: Named | null;
  section: Named;
  room: string;
  /** Times are "HH:mm". */
  startTime: string;
  absentCutoffTime: string;
  endTime: string;
};

export type TodayClass = ClassInfo & {
  note: string;
  noClass: boolean;
  /** ISO times that decide what is open. */
  opensAt: string;
  timeInClosesAt: string;
  closesAt: string;
  students: Student[];
};

/** A class with its usual hours, whether or not it has a date today. */
export type TeacherClass = ClassInfo & { studentCount: number };

export type UpcomingDate = {
  classId: string;
  date: string;
  room: string;
  startTime: string;
  absentCutoffTime: string;
  endTime: string;
  note: string;
  noClass: boolean;
};

export type TabletState = {
  serverTime: string;
  date: string;
  teacher: Teacher;
  currentClassId: string | null;
  nextClassId: string | null;
  classes: TodayClass[];
  teacherClasses: TeacherClass[];
  upcoming: UpcomingDate[];
};

export type AttendanceRecord = {
  id: string;
  date: string;
  time: string;
  type: AttendanceType;
  status: AttendanceStatus;
  photoUrl: string;
};
