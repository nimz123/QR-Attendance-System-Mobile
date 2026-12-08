import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { AttendanceType, TodayClass } from '@/api/types';
import { Button, Card, Heading, Message } from '@/components/ui';
import { Colors, Fonts, Radius } from '@/constants/theme';
import { canTimeIn, subjectName } from '@/tablet/classes';
import { formatTime } from '@/utils/format';

type Props = {
  cls: TodayClass;
  /** All classes whose check-in window is open, for switching. */
  open: TodayClass[];
  now: number;
  type: AttendanceType;
  onSelectClass: (id: string) => void;
  onSelectType: (type: AttendanceType) => void;
  onStart: (method: 'qr' | 'manual', type: AttendanceType) => void;
};

export function CurrentClass({
  cls,
  open,
  now,
  type,
  onSelectClass,
  onSelectType,
  onStart,
}: Props) {
  const timeInOpen = canTimeIn(cls, now);
  const chosen: AttendanceType = timeInOpen ? type : 'Out';
  const details = [
    ['Room', cls.room || 'None'],
    ['Start', formatTime(cls.startTime) || '-'],
    ['Absent after', formatTime(cls.absentCutoffTime) || '-'],
    ['End', formatTime(cls.endTime) || '-'],
  ];

  return (
    <Card>
      {open.length > 1 ? (
        <View style={styles.choices}>
          {open.map((c) => (
            <Choice
              key={c.id}
              label={`${subjectName(c)} • ${c.section.name}`}
              selected={c.id === cls.id}
              onPress={() => onSelectClass(c.id)}
            />
          ))}
        </View>
      ) : null}

      <Heading title={subjectName(cls)} subtitle={cls.section.name} />
      <View style={styles.details}>
        {details.map(([label, value]) => (
          <View key={label} style={styles.detail}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{value}</Text>
          </View>
        ))}
      </View>
      {cls.note ? <Message kind="info">{cls.note}</Message> : null}

      {cls.noClass ? (
        <Message kind="warning">No class. Check-in is closed.</Message>
      ) : (
        <>
          <View style={styles.choices}>
            <Choice
              label="Time In"
              selected={chosen === 'In'}
              disabled={!timeInOpen}
              onPress={() => onSelectType('In')}
            />
            <Choice
              label="Time Out"
              selected={chosen === 'Out'}
              onPress={() => onSelectType('Out')}
            />
          </View>
          {timeInOpen ? null : (
            <Message kind="warning">This class has ended, so Time In is closed.</Message>
          )}
          <Button label="Scan My QR" onPress={() => onStart('qr', chosen)} />
          <Button
            label="Enter Manually"
            variant="secondary"
            onPress={() => onStart('manual', chosen)}
          />
        </>
      )}
    </Card>
  );
}

function Choice({
  label,
  selected,
  disabled,
  onPress,
}: {
  label: string;
  selected: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.choice, selected && styles.selected, disabled && styles.disabled]}>
      <Text style={[styles.choiceText, selected && styles.selectedText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  choice: {
    flexGrow: 1,
    flexBasis: 140,
    minHeight: 60,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: Radius.field,
    borderWidth: 1,
    borderColor: Colors.fieldBorder,
    backgroundColor: Colors.field,
  },
  selected: { backgroundColor: Colors.primary, borderColor: Colors.focus },
  disabled: { opacity: 0.4 },
  choiceText: { fontFamily: Fonts.bold, fontSize: 17, color: Colors.text, textAlign: 'center' },
  selectedText: { color: Colors.white },
  details: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  detail: { flexGrow: 1, flexBasis: 120, alignItems: 'center', gap: 2 },
  label: { fontFamily: Fonts.bold, fontSize: 13, color: Colors.muted },
  value: { fontFamily: Fonts.mono, fontSize: 18, color: Colors.white },
});
