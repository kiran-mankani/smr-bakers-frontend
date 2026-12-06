import { useRef, useState } from "react";
import { FlatList, Platform, Pressable, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";
import { AppImage, IconButton } from "@/components/ui";
import { colors, shadow, spacing } from "@/theme";

/* Swipeable image slider. Width comes from onLayout (not the window) so pages
   line up inside any container; arrows + tappable dots make it usable with a mouse on web. */
export function ImageCarousel({ images, height = 340 }: { images: string[]; height?: number }) {
  const listRef = useRef<FlatList<string>>(null);
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const list = images.length ? images : [""];
  const multiple = list.length > 1;

  const goTo = (i: number) => {
    const next = Math.max(0, Math.min(list.length - 1, i));
    listRef.current?.scrollToOffset({ offset: next * width, animated: true });
    setIndex(next);
  };

  // onMomentumScrollEnd doesn't fire on web, so track the page while scrolling
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!width) return;
    const i = Math.round(e.nativeEvent.contentOffset.x / width);
    if (i !== index) setIndex(i);
  };

  return (
    <View style={{ backgroundColor: colors.surface }}>
      <View style={{ height }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 && (
          <FlatList
            ref={listRef}
            data={list}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(uri, i) => `${uri}-${i}`}
            onScroll={onScroll}
            scrollEventThrottle={16}
            getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
            renderItem={({ item }) => <AppImage uri={item} style={{ width, height }} contentFit="contain" />}
          />
        )}

        {multiple && Platform.OS === "web" && (
          <>
            {index > 0 && (
              <View style={[styles.arrow, { left: spacing.md }, shadow(2)]}>
                <IconButton icon="chevron-back" onPress={() => goTo(index - 1)} accessibilityLabel="Previous image" />
              </View>
            )}
            {index < list.length - 1 && (
              <View style={[styles.arrow, { right: spacing.md }, shadow(2)]}>
                <IconButton icon="chevron-forward" onPress={() => goTo(index + 1)} accessibilityLabel="Next image" />
              </View>
            )}
          </>
        )}
      </View>

      {multiple && (
        <View style={styles.dots}>
          {list.map((_, i) => (
            <Pressable key={i} onPress={() => goTo(i)} hitSlop={6} accessibilityLabel={`Show image ${i + 1}`}>
              <View style={[styles.dot, i === index && styles.dotActive]} />
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  arrow: { position: "absolute", top: "50%", marginTop: -20, borderRadius: 20 },
  dots: { flexDirection: "row", justifyContent: "center", gap: 6, paddingVertical: spacing.sm },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
  dotActive: { width: 18, backgroundColor: colors.primary },
});
