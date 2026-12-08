import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Student } from '@/api/types';
import { TextField } from '@/components/ui';
import { Colors, Fonts, Radius } from '@/constants/theme';

const SHOWN = 8;

type Props = {
  students: Student[];
  onSelect: (student: { id: string; name: string }) => void;
  onActivity: () => void;
};

/** Search the class by name, or type a 6-digit student ID. */
export function StudentPicker({ students, onSelect, onActivity }: Props) {
  const [query, setQuery] = useState('');
  const text = query.trim().toLowerCase();
  const matches = students.filter(
    (s) => s.name.toLowerCase().includes(text) || s.studentCode?.startsWith(text),
  );
  // Someone who is not in the list can still type their ID; the server checks it.
  const typedId = /^\d{6}$/.test(text) && !students.some((s) => s.studentCode === text);

  return (
    <View style={styles.group}>
      <TextField
        label="YOUR NAME OR 6-DIGIT STUDENT ID"
        value={query}
        onChangeText={(value) => {
          onActivity();
          setQuery(value);
        }}
      />
      {matches.slice(0, SHOWN).map((s) => (
        <Option
          key={s.id}
          title={s.name}
          detail={s.studentCode}
          onPress={() => onSelect({ id: s.id, name: s.name })}
        />
      ))}
      {typedId ? (
        <Option
          title={`Use student ID ${text}`}
          onPress={() => onSelect({ id: text, name: `Student ID ${text}` })}
        />
      ) : null}
      {matches.length > SHOWN ? (
        <Text style={styles.hint}>Type more to see the other names.</Text>
      ) : null}
      {matches.length === 0 && !typedId ? (
        <Text style={styles.hint}>
          {students.length
            ? 'No name matches. Type your 6-digit student ID.'
            : 'This class has no students listed. Type your 6-digit student ID.'}
        </Text>
      ) : null}
    </View>
  );
}

function Option({
  title,
  detail,
  onPress,
}: {
  title: string;
  detail?: string;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.option}>
      <Text style={styles.name}>{title}</Text>
      {detail ? <Text style={styles.detail}>{detail}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: { gap: 10 },
  option: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radius.field,
    borderWidth: 1,
    borderColor: Colors.fieldBorder,
    backgroundColor: Colors.field,
  },
  name: { flex: 1, fontFamily: Fonts.bold, fontSize: 18, color: Colors.white },
  detail: { fontFamily: Fonts.mono, fontSize: 15, color: Colors.muted },
  hint: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.muted, textAlign: 'center' },
});
