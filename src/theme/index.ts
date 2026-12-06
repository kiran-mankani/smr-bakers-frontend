import { Platform, type TextStyle, type ViewStyle } from "react-native";

/* =====================================================================
   Design tokens — the single source of truth for the app's look.
   SMR brand palette (from the packaging): deep navy primary, cream/gold accent.
   ===================================================================== */

export const colors = {
  primary: "#1F2A5C",
  primaryDark: "#141C40",
  primarySoft: "#E9EBF5",
  accent: "#B8935A",
  accentSoft: "#F6EEDF",

  background: "#FAF7F1",
  surface: "#FFFFFF",
  surfaceMuted: "#F3EFE6",
  border: "#E8E2D5",
  overlay: "rgba(20, 28, 64, 0.5)",

  text: "#151B3B",
  textSecondary: "#4A5072",
  textMuted: "#9A9CAE",
  textInverse: "#FFFFFF",
  cream: "#F2E8D5",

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
  xl: 24,
  pill: 999,
} as const;

/* Page widths: content is centred and capped on tablets / desktop so lines
   and forms never stretch across a wide browser window. */
export const layout = {
  breakpoints: { tablet: 768, desktop: 1100 },
  maxWidth: 1200,
  readableWidth: 820,
  formWidth: 520,
} as const;

/* Spread into a ScrollView/FlatList contentContainerStyle to centre a page */
export const pageContainer = (maxWidth: number = layout.maxWidth) =>
  ({ width: "100%", maxWidth, alignSelf: "center" }) as const;

const font = (size: number, weight: TextStyle["fontWeight"], letterSpacing = 0, lineHeight?: number): TextStyle => ({
  fontSize: size,
  fontWeight: weight,
  letterSpacing,
  lineHeight: lineHeight ?? Math.round(size * 1.35),
});

export const typography = {
  display: font(30, "800", -0.6),
  h1: font(24, "800", -0.4),
  h2: font(19, "700", -0.2),
  h3: font(16, "700", -0.1),
  body: font(15, "400"),
  bodyBold: font(15, "600"),
  small: font(13, "400"),
  smallBold: font(13, "600"),
  caption: font(11, "500", 0.1),
} as const;

export type TypographyVariant = keyof typeof typography;

export const shadow = (level: 1 | 2 | 3 = 1): ViewStyle =>
  Platform.select<ViewStyle>({
    android: { elevation: level * 2 },
    default: {
      shadowColor: "#141C40",
      shadowOpacity: 0.04 + level * 0.025,
      shadowRadius: 6 + level * 6,
      shadowOffset: { width: 0, height: 2 + level * 2 },
    },
  }) as ViewStyle;

export const theme = { colors, spacing, radius, typography, shadow, layout };
export default theme;
