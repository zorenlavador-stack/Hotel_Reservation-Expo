import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { fromISO, nightsBetween } from '../lib/format';
import { colors, fonts, radius, shadow, space } from '../lib/theme';

function DateBlock({ label, date, end }: { label: string; date: string; end?: boolean }) {
  const d = fromISO(date);
  return (
    <View style={{ alignItems: end ? 'flex-end' : 'flex-start' }}>
      <Text style={s.small}>{label}</Text>
      <Text style={s.day}>{d.getDate()}</Text>
      <Text style={s.month}>
        {d.toLocaleDateString('en-US', { weekday: 'short' })}, {d.toLocaleDateString('en-US', { month: 'short' })} {d.getFullYear()}
      </Text>
    </View>
  );
}

/** The stay shown like a hotel ticket: dates on top, a tear line, then details. */
export default function StayTicket({
  checkIn, checkOut, children,
}: { checkIn: string; checkOut: string; children?: ReactNode }) {
  const nights = nightsBetween(checkIn, checkOut);
  return (
    <View style={s.ticket}>
      <View style={s.top}>
        <DateBlock label="Check-in" date={checkIn} />
        <View style={s.middle}>
          <Ionicons name="moon" size={16} color={colors.gold} />
          <Text style={s.nights}>{nights} {nights === 1 ? 'night' : 'nights'}</Text>
        </View>
        <DateBlock label="Check-out" date={checkOut} end />
      </View>
      {children && (
        <>
          <View style={s.tear}>
            <View style={[s.notch, { marginLeft: -10 }]} />
            <View style={s.dash} />
            <View style={[s.notch, { marginRight: -10 }]} />
          </View>
          <View style={s.bottom}>{children}</View>
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  ticket: { backgroundColor: colors.white, borderRadius: radius.md, ...shadow },
  top: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: colors.navy, padding: space.lg,
    borderTopLeftRadius: radius.md, borderTopRightRadius: radius.md,
  },
  middle: { alignItems: 'center', gap: 2 },
  nights: { color: colors.white, fontSize: 12, fontWeight: '600' },
  small: { color: '#b9c0d0', fontSize: 12 },
  day: { color: colors.white, fontFamily: fonts.display, fontSize: 34, lineHeight: 42 },
  month: { color: '#b9c0d0', fontSize: 12 },
  tear: { flexDirection: 'row', alignItems: 'center', height: 20 },
  notch: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.bg },
  dash: { flex: 1, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: colors.border },
  bottom: { paddingHorizontal: space.lg, paddingBottom: space.lg, paddingTop: space.xs },
});
