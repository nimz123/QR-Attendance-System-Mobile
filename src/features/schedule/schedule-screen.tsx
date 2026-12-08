import { useRouter } from 'expo-router';
import { Fragment } from 'react';
import { StyleSheet, Text } from 'react-native';

import type { TabletState } from '@/api/types';
import { Screen } from '@/components/screen';
import { Button, Card, Heading, Message } from '@/components/ui';
import { Colors, Fonts } from '@/constants/theme';
import { ClassRow } from '@/features/home/class-row';
import { subjectName } from '@/tablet/classes';
import { useTablet } from '@/tablet/tablet-context';
import { formatDate, formatHours } from '@/utils/format';

/** Read-only. Check-in happens on the main screen. */
export function ScheduleScreen() {
  const { data, connected } = useTablet();
  const router = useRouter();

  return (
    <Screen>
      <Button label="Back" variant="secondary" onPress={() => router.back()} />
      {connected ? null : <Message kind="error">Not connected. Trying again...</Message>}
      {data ? <Content data={data} /> : null}
    </Screen>
  );
}

function Content({ data }: { data: TabletState }) {
  const classes = new Map(data.teacherClasses.map((c) => [c.id, c]));
  const dates = [...new Set(data.upcoming.map((u) => u.date))];

  return (
    <>
      <Heading title="Teacher Schedule" subtitle={data.teacher.name} />

      <Card>
        <Text style={styles.section}>Today</Text>
        {data.classes.length === 0 ? <Text style={styles.empty}>No classes today.</Text> : null}
        {data.classes.map((c) => (
          <ClassRow
            key={c.id}
            title={`${subjectName(c)} • ${c.section.name}`}
            lines={[formatHours(c.startTime, c.endTime), c.room && `Room: ${c.room}`, c.note]}
            highlighted={c.id === data.currentClassId}
            badge={c.noClass ? 'No class' : c.id === data.currentClassId ? 'Now' : undefined}
          />
        ))}
      </Card>

      <Card>
        <Text style={styles.section}>Upcoming</Text>
        {dates.length === 0 ? (
          <Text style={styles.empty}>
            No upcoming dates. Your teacher can add them on the website.
          </Text>
        ) : null}
        {dates.map((date) => (
          <Fragment key={date}>
            <Text style={styles.date}>{formatDate(date)}</Text>
            {data.upcoming
              .filter((u) => u.date === date)
              .map((u) => {
                const cls = classes.get(u.classId);
                return (
                  <ClassRow
                    key={u.classId}
                    title={cls ? `${subjectName(cls)} • ${cls.section.name}` : 'Class'}
                    lines={[
                      formatHours(u.startTime, u.endTime),
                      u.room && `Room: ${u.room}`,
                      u.note,
                    ]}
                    badge={u.noClass ? 'No class' : undefined}
                  />
                );
              })}
          </Fragment>
        ))}
      </Card>

      <Card>
        <Text style={styles.section}>Subjects and sections</Text>
        {data.teacherClasses.length === 0 ? (
          <Text style={styles.empty}>No subjects or sections are assigned yet.</Text>
        ) : null}
        {data.teacherClasses.map((c) => (
          <ClassRow
            key={c.id}
            title={`${subjectName(c)} • ${c.section.name}`}
            lines={[
              formatHours(c.startTime, c.endTime) || 'No usual hours set',
              c.room && `Room: ${c.room}`,
              `${c.studentCount} ${c.studentCount === 1 ? 'student' : 'students'}`,
            ]}
          />
        ))}
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  section: { fontFamily: Fonts.heading, fontSize: 20, color: Colors.accent },
  date: { fontFamily: Fonts.bold, fontSize: 16, color: Colors.white },
  empty: { fontFamily: Fonts.semiBold, fontSize: 16, color: Colors.muted },
});
