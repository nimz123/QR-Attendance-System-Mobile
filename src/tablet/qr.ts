export type QrKind = 'tablet-setup' | 'student';

const NEEDED: Record<QrKind, string> = {
  'tablet-setup': "Scan the teacher's Tablet Setup QR code.",
  student: 'Scan your own check-in QR code from the website.',
};

/** The code inside an EDULECTRICAL QR of the wanted kind, or what to tell the user. */
export function readQr(raw: string, wanted: QrKind): { code: string } | { error: string } {
  try {
    const data = JSON.parse(raw);
    if (data?.system === 'EDULECTRICAL' && typeof data.code === 'string' && data.code) {
      if (data.kind === wanted) return { code: data.code };
      if (data.kind === 'student') return { error: `That is a student QR code. ${NEEDED[wanted]}` };
      if (data.kind === 'tablet-setup') {
        return { error: `That is a teacher setup QR code. ${NEEDED[wanted]}` };
      }
    }
  } catch {
    // Not JSON, so not one of ours.
  }
  return { error: `This is not the right QR code. ${NEEDED[wanted]}` };
}
