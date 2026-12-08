import { StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts, Radius } from '@/constants/theme';

type Props = {
  title: string;
  lines: (string | false | undefined)[];
  /** Short label such as "Now" or "No class". */
  badge?: string;
  highlighted?: boolean;
};

/** One class in a list: subject and section, then its details. */
export function ClassRow({ title, lines, badge, highlighted }: Props) {
  return (
    <View style={[styles.row, highlighted && styles.highlighted]}>
      <View style={styles.top}>
        <Text style={styles.title}>{title}</Text>
        {badge ? <Text style={styles.badge}>{badge}</Text> : null}
      </View>
      {lines.map((line, index) =>
        line ? (
          <Text key={index} style={styles.line}>
            {line}
          </Text>
        ) : null,
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: Colors.field,
    borderColor: Colors.divider,
    borderWidth: 1,
    borderRadius: Radius.field,
    padding: 14,
    gap: 4,
  },
  highlighted: { borderColor: Colors.focus, borderWidth: 2 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  title: { flex: 1, fontFamily: Fonts.bold, fontSize: 17, color: Colors.white },
  badge: { fontFamily: Fonts.bold, fontSize: 14, color: Colors.warning },
  line: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.muted },
});
