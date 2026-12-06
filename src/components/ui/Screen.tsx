import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets, type Edge } from "react-native-safe-area-context";
import { colors, layout, radius, shadow, spacing } from "@/theme";
import { useBreakpoint } from "@/hooks/useBreakpoint";
import { SHOW_SCROLLBAR } from "@/hooks/useProductGrid";

interface ScreenProps {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  /* Safe-area edges; screens under a native header usually need none on top */
  edges?: Edge[];
  refreshing?: boolean;
  onRefresh?: () => void;
  footer?: React.ReactNode;
  background?: string;
  contentStyle?: StyleProp<ViewStyle>;
  /* Content is centred and capped at this width on big screens */
  maxWidth?: number;
  /* On tablets/desktop, show the content as a floating card (auth, forms) */
  card?: boolean;
}

export function Screen({
  children,
  scroll,
  padded = true,
  edges = [],
  refreshing,
  onRefresh,
  footer,
  background = colors.background,
  contentStyle,
  maxWidth = layout.readableWidth,
  card,
}: ScreenProps) {
  const { isTablet } = useBreakpoint();
  const asCard = card && isTablet;
  const inner = [
    styles.inner,
    { maxWidth },
    padded && styles.padded,
    padded && isTablet && styles.paddedWide,
    asCard && [styles.card, shadow(2)],
    card && !isTablet && { backgroundColor: colors.surface },
    contentStyle,
  ];

  const content = scroll ? (
    <ScrollView
      contentContainerStyle={[{ flexGrow: 1 }, asCard && styles.cardScroll]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={SHOW_SCROLLBAR}
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />
        ) : undefined
      }
    >
      <View style={[inner, !asCard && { flexGrow: 1 }]}>{children}</View>
    </ScrollView>
  ) : (
    <View style={[inner, { flex: 1 }]}>{children}</View>
  );

  return (
    <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: card && !isTablet ? colors.surface : background }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {content}
        {footer && <StickyFooter>{footer}</StickyFooter>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/* Bottom action bar (e.g. "Add to cart", "Place order") */
export function StickyFooter({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.footer, shadow(3), { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
      <View style={styles.footerInner}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  inner: { width: "100%", alignSelf: "center" },
  padded: { padding: spacing.lg },
  paddedWide: { padding: spacing.xxl },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xxxl,
  },
  cardScroll: { justifyContent: "center", paddingVertical: spacing.xxxl, paddingHorizontal: spacing.lg },
  footer: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  footerInner: { width: "100%", maxWidth: layout.readableWidth, alignSelf: "center" },
});
