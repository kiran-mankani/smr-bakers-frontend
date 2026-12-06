import { Platform, type TextStyle, type ViewStyle } from "react-native";

/* =====================================================================
   Design tokens — the single source of truth for the app's look.
   Fresh-grocery palette: green primary, warm orange accent.
   ===================================================================== */

export const colors = {
  primary: "#0F9D58",
  primaryDark: "#0B7A44",
  primarySoft: "#E8F5EE",
  accent: "#FF8A00",
  accentSoft: "#FFF3E0",

  background: "#F6F7F9",
  surface: "#FFFFFF",
  surfaceMuted: "#F1F3F5",
  border: "#E6E8EC",
  overlay: "rgba(17, 24, 39, 0.45)",

  text: "#111827",
  textSecondary: "#4B5563",
  textMuted: "#9CA3AF",
  textInverse: "#FFFFFF",

  success: "#16A34A",
  successSoft: "#DCFCE7",
  warning: "#D97706",
  warningSoft: "#FEF3C7",
  danger: "#DC2626",
  dangerSoft: "#FEE2E2",
  info: "#2563EB",
  infoSoft: "#DBEAFE",
  purple: "#7C3AED",
  purpleSoft: "#EDE9FE",

  star: "#F59E0B",
} as const;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

const font = (size: number, weight: TextStyle["fontWeight"], lineHeight?: number): TextStyle => ({
  fontSize: size,
  fontWeight: weight,
  lineHeight: lineHeight ?? Math.round(size * 1.35),
});

export const typography = {
  display: font(28, "800"),
  h1: font(22, "800"),
  h2: font(18, "700"),
  h3: font(16, "700"),
  body: font(15, "400"),
  bodyBold: font(15, "600"),
  small: font(13, "400"),
  smallBold: font(13, "600"),
  caption: font(11, "500"),
} as const;

export type TypographyVariant = keyof typeof typography;

export const shadow = (level: 1 | 2 | 3 = 1): ViewStyle =>
  Platform.select<ViewStyle>({
    android: { elevation: level * 2 },
    default: {
      shadowColor: "#0F172A",
      shadowOpacity: 0.06 + level * 0.02,
      shadowRadius: 4 + level * 4,
      shadowOffset: { width: 0, height: level * 2 },
    },
  }) as ViewStyle;

export const theme = { colors, spacing, radius, typography, shadow };
export default theme;
