import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { fromISO, shortDate, toISO } from '../lib/format';
import { colors, radius, space, type } from '../lib/theme';

/** A tap-to-open calendar. Works on Android, iOS and web without extra packages. */
export default function DateField({
  label, value, min, onChange,
}: { label: string; value: string; min: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(fromISO(value));

  const y = month.getFullYear();
  const m = month.getMonth();
  const blanks = new Date(y, m, 1).getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const canGoBack = toISO(new Date(y, m, 0)) >= min;

  const arrow = (step: number, enabled: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={step < 0 ? 'Previous month' : 'Next month'}
      disabled={!enabled}
      onPress={() => setMonth(new Date(y, m + step, 1))}
      style={[s.arrow, !enabled && { opacity: 0.25 }]}
    >
      <Ionicons name={step < 0 ? 'chevron-back' : 'chevron-forward'} size={20} color={colors.navy} />
    </Pressable>
  );

  return (
    <View style={{ flex: 1 }}>
      <Text style={[type.label, { marginBottom: 6 }]}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${shortDate(value)}`}
        onPress={() => { setMonth(fromISO(value)); setOpen(true); }}
        style={s.field}
      >
        <Ionicons name="calendar-outline" size={18} color={colors.goldText} />
        <Text style={s.value}>{shortDate(value)}</Text>
      </Pressable>

      <Modal transparent animationType="fade" visible={open} onRequestClose={() => setOpen(false)}>
        <View style={s.overlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} accessibilityLabel="Close calendar" />
          <View style={s.sheet}>
            <View style={s.head}>
              {arrow(-1, canGoBack)}
              <Text style={type.section}>
                {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </Text>
              {arrow(1, true)}
            </View>
            <View style={s.grid}>
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                <Text key={d} style={[s.cell, s.weekday]}>{d}</Text>
              ))}
              {Array.from({ length: blanks }, (_, i) => <View key={'b' + i} style={s.cell} />)}
              {Array.from({ length: days }, (_, i) => {
                const iso = toISO(new Date(y, m, i + 1));
                const off = iso < min;
                const on = iso === value;
                return (
                  <Pressable
                    key={iso}
                    accessibilityRole="button"
                    accessibilityLabel={shortDate(iso)}
                    disabled={off}
                    onPress={() => { onChange(iso); setOpen(false); }}
                    style={s.cell}
                  >
                    <View style={[s.dot, on && { backgroundColor: colors.gold }]}>
                      <Text style={[s.num, off && { color: '#c3c8d1' }, on && { fontWeight: '700' }]}>{i + 1}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  field: {
    flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 52, paddingHorizontal: space.md,
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, backgroundColor: colors.white,
  },
  value: { fontSize: 14, fontWeight: '600', color: colors.navy },
  overlay: { flex: 1, backgroundColor: 'rgba(20,33,61,0.6)', justifyContent: 'center', padding: space.lg },
  sheet: {
    width: '100%', maxWidth: 380, alignSelf: 'center', backgroundColor: colors.white,
    borderRadius: radius.lg, padding: space.lg,
  },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.md },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.28%', height: 44, alignItems: 'center', justifyContent: 'center' },
  weekday: { textAlign: 'center', fontSize: 12, color: colors.muted, height: 24 },
  dot: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  num: { fontSize: 14, color: colors.navy },
});
