import { Image } from 'expo-image';
import { useFocusEffect, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { photoUri } from '@/api/client';
import type { AttendanceType, TabletState, TodayClass } from '@/api/types';
import { Screen } from '@/components/screen';
import { Button, Card, Heading, Message } from '@/components/ui';
import { Colors, Fonts } from '@/constants/theme';
import { classesNow, pickClass, subjectName } from '@/tablet/classes';
import { manilaClock, useServerNow } from '@/tablet/clock';
import { useTablet } from '@/tablet/tablet-context';
import { formatHours } from '@/utils/format';

import { ChangeTeacher } from './change-teacher';
import { ClassRow } from './class-row';
import { CurrentClass } from './current-class';

const NOTICE_MS = 8000;

export function HomeScreen() {
  const { data, connected, notice, showNotice, refresh } = useTablet();
  const { width, height } = useWindowDimensions();
  const twoColumns = width > height && width >= 900;

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => showNotice(null), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice, showNotice]);

  return (
    <Screen wide={twoColumns}>
      {connected ? null : <Message kind="error">Not connected. Trying again...</Message>}
      {notice ? <Message kind={notice.kind}>{notice.text}</Message> : null}
      {data ? (
        // A new teacher starts from a clean screen.
        <Schedule key={data.teacher.id} data={data} twoColumns={twoColumns} />
      ) : (
        <Card>
          <ActivityIndicator size="large" color={Colors.focus} />
          <Button label="Try Again" variant="secondary" onPress={refresh} />
        </Card>
      )}
    </Screen>
  );
}

function Schedule({ data, twoColumns }: { data: TabletState; twoColumns: boolean }) {
  const { clockOffset, showNotice } = useTablet();
  const router = useRouter();
  const now = useServerNow(clockOffset);
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [type, setType] = useState<AttendanceType>('In');
  const [menu, setMenu] = useState(false);

  // The next student starts from the current class again.
  useFocusEffect(useCallback(() => () => setChosenId(null), []));

  const open = classesNow(data.classes, now);
  const cls = pickClass(open, chosenId, data.currentClassId);
  const next = data.classes.find((c) => c.id === data.nextClassId && c.id !== cls?.id);
  const others = data.classes.filter((c) => c.id !== cls?.id && c.id !== next?.id);
  const clock = manilaClock(now);
  const photo = photoUri(data.teacher.photo);

  const current = cls ? (
    <CurrentClass
      cls={cls}
      open={open}
      now={now}
      type={type}
      onSelectClass={setChosenId}
      onSelectType={setType}
      onStart={(method, chosen) => {
        showNotice(null);
        setMenu(false);
        router.push({ pathname: '/check-in', params: { classId: cls.id, type: chosen, method } });
      }}
    />
  ) : (
    <Card>
      <Heading
        title={data.classes.length ? 'No class right now' : 'No classes today'}
        subtitle="Check-in is closed."
      />
    </Card>
  );

  const today =
    next || others.length ? (
      <Card>
        {next ? (
          <>
            <Text style={styles.section}>Next class</Text>
            <TodayRow cls={next} />
          </>
        ) : null}
        {others.length ? (
          <>
            <Text style={styles.section}>Other classes today</Text>
            {others.map((c) => (
              <TodayRow key={c.id} cls={c} />
            ))}
          </>
        ) : null}
      </Card>
    ) : null;

  const teacher = (
    <Card>
      <View style={styles.clock}>
        <Text style={styles.time} adjustsFontSizeToFit numberOfLines={1}>
          {clock.time} {clock.period}
        </Text>
        <Text style={styles.date}>{clock.date}</Text>
      </View>
      <View style={styles.teacher}>
        <View style={styles.photo}>
          {photo ? (
            <Image source={{ uri: photo }} style={styles.image} accessibilityLabel="Teacher photo" />
          ) : (
            <SymbolView
              name={{ ios: 'person.fill', android: 'person', web: 'person' }}
              tintColor={Colors.disabled}
              size={32}
            />
          )}
        </View>
        <Text style={styles.name}>{data.teacher.name}</Text>
      </View>
      <View style={styles.actions}>
        <View style={styles.action}>
          <Button
            label="Teacher Schedule"
            variant="secondary"
            onPress={() => router.push('/schedule')}
          />
        </View>
        <View style={styles.action}>
          <Button label="Change Teacher" variant="secondary" onPress={() => setMenu(!menu)} />
        </View>
      </View>
    </Card>
  );

  const changeTeacher = menu ? (
    <ChangeTeacher onClose={() => setMenu(false)} />
  ) : null;

  // Landscape: the current class starts at the top, so the buttons need no scrolling.
  return twoColumns ? (
    <View style={styles.columns}>
      <View style={styles.main}>{current}</View>
      <View style={styles.side}>
        {teacher}
        {changeTeacher}
        {today}
      </View>
    </View>
  ) : (
    <>
      {teacher}
      {changeTeacher}
      {current}
      {today}
    </>
  );
}

function TodayRow({ cls }: { cls: TodayClass }) {
  return (
    <ClassRow
      title={`${subjectName(cls)} • ${cls.section.name}`}
      lines={[formatHours(cls.startTime, cls.endTime), cls.room && `Room: ${cls.room}`, cls.note]}
      badge={cls.noClass ? 'No class' : undefined}
    />
  );
}

const styles = StyleSheet.create({
  clock: { alignItems: 'center' },
  time: { fontFamily: Fonts.mono, fontSize: 52, color: Colors.white },
  date: { fontFamily: Fonts.semiBold, fontSize: 18, color: Colors.text },
  teacher: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  photo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.field,
  },
  image: { width: '100%', height: '100%' },
  name: { flexShrink: 1, fontFamily: Fonts.heading, fontSize: 24, color: Colors.white },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  action: { flexGrow: 1, flexBasis: 200 },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: 16 },
  main: { flex: 3 },
  side: { flex: 2, gap: 16 },
  section: { fontFamily: Fonts.heading, fontSize: 18, color: Colors.accent },
});
