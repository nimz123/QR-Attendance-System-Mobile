import { StyleSheet, Text, View } from 'react-native';

import type { AttendanceStatus, AttendanceType } from '@/api/types';
import { Button, Card } from '@/components/ui';
import { Colors, Fonts, Radius } from '@/constants/theme';
import { formatTime } from '@/utils/format';

export type Result = {
  name: string;
  subject: string;
  type: AttendanceType;
  status: AttendanceStatus;
  time: string;
};

const STATUS: Record<AttendanceStatus, { title: string; background: string; text: string }> = {
  Present: { title: 'Present - on time', background: Colors.success, text: Colors.white },
  Late: { title: 'Late', background: Colors.warning, text: Colors.card },
  Absent: { title: 'Absent - after the cutoff', background: Colors.error, text: Colors.card },
  'Pending Approval': {
    title: "Waiting for the teacher's approval",
    background: Colors.focus,
    text: Colors.white,
  },
};

export function ResultView({ result, onNext }: { result: Result; onNext: () => void }) {
  // For a Time Out, only confirm that it was saved.
  const look =
    result.type === 'Out'
      ? { title: 'Time Out saved', background: Colors.success, text: Colors.white }
      : (STATUS[result.status] ?? STATUS['Pending Approval']);
  const color = { color: look.text };

  return (
    <Card>
      <View
        style={[styles.banner, { backgroundColor: look.background }]}
        accessibilityLiveRegion="polite">
        <Text style={[styles.title, color]}>{look.title}</Text>
        <Text style={[styles.time, color]}>{formatTime(result.time)}</Text>
      </View>
      <Text style={styles.name}>{result.name}</Text>
      <Text style={styles.subject}>
        {result.subject} • {result.type === 'In' ? 'Time In' : 'Time Out'}
      </Text>
      <Button label="Next Student" onPress={onNext} />
    </Card>
  );
}

const styles = StyleSheet.create({
  banner: { borderRadius: Radius.card, padding: 24, alignItems: 'center', gap: 6 },
  title: { fontFamily: Fonts.heading, fontSize: 30, textAlign: 'center' },
  time: { fontFamily: Fonts.mono, fontSize: 26 },
  name: { fontFamily: Fonts.heading, fontSize: 26, color: Colors.white, textAlign: 'center' },
  subject: { fontFamily: Fonts.semiBold, fontSize: 18, color: Colors.text, textAlign: 'center' },
});
