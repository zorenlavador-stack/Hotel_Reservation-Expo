import { Platform, TextStyle, ViewStyle } from 'react-native';

export const colors = {
  navy: '#14213d',
  gold: '#d4a017',
  goldSoft: '#f6ecd0',
  goldText: '#8a6500', // gold dark enough to read on white
  bg: '#f8f9fa',
  white: '#ffffff',
  lightBlue: '#eaf4f8',
  text: '#14213d',
  muted: '#6b7280',
  border: '#dde1e8',
  success: '#198754',
  successBg: '#e5f3ec',
  warning: '#f0ad4e',
  warningBg: '#fdf1de',
  error: '#dc3545',
  errorBg: '#fcebec',
};

export const fonts = {
  display: 'PlayfairDisplay_700Bold',
  displayItalic: 'PlayfairDisplay_500Medium_Italic',
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 10, md: 16, lg: 24, pill: 999 };

export const type: Record<string, TextStyle> = {
  screen: { fontFamily: fonts.display, fontSize: 30, lineHeight: 38, color: colors.navy },
  section: { fontFamily: fonts.display, fontSize: 21, lineHeight: 28, color: colors.navy },
  card: { fontFamily: fonts.display, fontSize: 19, lineHeight: 25, color: colors.navy },
  body: { fontSize: 15, lineHeight: 22, color: colors.text },
  support: { fontSize: 14, lineHeight: 20, color: colors.muted },
  label: { fontSize: 13, fontWeight: '600', color: colors.muted },
};

export const shadow: ViewStyle = Platform.select<ViewStyle>({
  android: { elevation: 2 },
  default: {
    shadowColor: colors.navy,
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
  },
})!;
