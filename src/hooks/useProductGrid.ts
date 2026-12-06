import { useCallback, useState } from "react";
import { Platform, useWindowDimensions, type LayoutChangeEvent } from "react-native";

/* Product cards look right between these widths. On a phone that means
   2 columns; tablets and desktop browsers get as many as fit. */
export const PRODUCT_CARD_MIN_WIDTH = 160;
export const PRODUCT_CARD_RAIL_WIDTH = 168;

/* Scrollbars help mouse users on the web; phones scroll by swiping. */
export const SHOW_SCROLLBAR = Platform.OS === "web";

/**
 * Responsive product grid.
 * @param chrome horizontal space around the grid (padding, side rails) used
 *               for the first render, before the real width is measured
 * @param padding horizontal padding inside the list (both sides together)
 * @param gap     space between cards
 */
export function useProductGrid({ chrome = 0, padding = 0, gap = 12 }: { chrome?: number; padding?: number; gap?: number } = {}) {
  const window = useWindowDimensions();
  const [measured, setMeasured] = useState<number>();

  const outer = measured ?? window.width - chrome;
  const inner = Math.max(0, outer - padding);
  const columns = Math.max(2, Math.floor((inner + gap) / (PRODUCT_CARD_MIN_WIDTH + gap)));
  const cardWidth = Math.floor((inner - gap * (columns - 1)) / columns);

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const w = Math.round(e.nativeEvent.layout.width);
    setMeasured((prev) => (prev === w ? prev : w));
  }, []);

  return {
    columns,
    cardWidth,
    onLayout,
    /* Style for one card: fills its share of the row but never grows past
       the column width, so a half-empty last row keeps the same card size */
    itemStyle: { flex: 1, maxWidth: cardWidth } as const,
  };
}
