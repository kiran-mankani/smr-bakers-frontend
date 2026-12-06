import { FlatList, View } from "react-native";
import { SectionHeader, Skeleton } from "@/components/ui";
import { radius, spacing } from "@/theme";
import type { Product } from "@/types/api";
import { PRODUCT_CARD_RAIL_WIDTH as CARD_WIDTH, SHOW_SCROLLBAR } from "@/hooks/useProductGrid";
import { ProductCard } from "./ProductCard";

/* Horizontal product carousel with a section title */
export function ProductRail({
  title,
  products,
  loading,
  onSeeAll,
}: {
  title: string;
  products?: Product[];
  loading?: boolean;
  onSeeAll?: () => void;
}) {
  if (!loading && (!products || products.length === 0)) return null;
  return (
    <View style={{ marginTop: spacing.xxl }}>
      <SectionHeader title={title} actionLabel={onSeeAll ? "See all" : undefined} onAction={onSeeAll} style={{ paddingHorizontal: spacing.lg }} />
      {loading ? (
        <View style={{ flexDirection: "row", gap: spacing.md, paddingHorizontal: spacing.lg }}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} width={CARD_WIDTH} height={250} rounded={radius.lg} />
          ))}
        </View>
      ) : (
        <FlatList
          horizontal
          data={products}
          keyExtractor={(p) => p._id}
          showsHorizontalScrollIndicator={SHOW_SCROLLBAR}
          contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.md, paddingBottom: SHOW_SCROLLBAR ? spacing.md : spacing.sm }}
          renderItem={({ item }) => <ProductCard product={item} style={{ width: CARD_WIDTH }} />}
        />
      )}
    </View>
  );
}
