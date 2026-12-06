import { useWindowDimensions } from "react-native";
import { layout } from "@/theme";

/* Screen-size helpers for responsive layouts (mobile-first) */
export function useBreakpoint() {
  const { width } = useWindowDimensions();
  return {
    width,
    isTablet: width >= layout.breakpoints.tablet,
    isDesktop: width >= layout.breakpoints.desktop,
  };
}
