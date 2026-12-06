import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppImage, AppText, toast } from "@/components/ui";
import { pickImages } from "@/features/account/usePickImage";
import { colors, radius, spacing } from "@/theme";
import { useUploadImages } from "../hooks";
import { SHOW_SCROLLBAR } from "@/hooks/useProductGrid";

/* Pick → upload to Cloudinary (via backend) → keep the returned URLs */
export function ImageManager({ value, onChange, max = 5 }: { value: string[]; onChange: (urls: string[]) => void; max?: number }) {
  const upload = useUploadImages();
  const remaining = max - value.length;

  const add = async () => {
    const files = await pickImages({ multiple: remaining > 1, limit: remaining, square: true });
    if (!files.length) return;
    upload.mutate(files.slice(0, remaining), {
      onSuccess: ({ urls }) => {
        onChange([...value, ...urls].slice(0, max));
        toast.success(`${urls.length} image${urls.length === 1 ? "" : "s"} uploaded`);
      },
    });
  };

  const makeCover = (i: number) => onChange([value[i], ...value.filter((_, j) => j !== i)]);

  return (
    <View style={{ marginBottom: spacing.lg }}>
      <AppText variant="smallBold" color={colors.textSecondary} style={{ marginBottom: spacing.sm }}>
        Images ({value.length}/{max}) · first image is the cover
      </AppText>
      <ScrollView horizontal showsHorizontalScrollIndicator={SHOW_SCROLLBAR} contentContainerStyle={{ gap: spacing.sm }}>
        {value.map((uri, i) => (
          <Pressable key={uri} onLongPress={() => makeCover(i)} style={styles.tile}>
            <AppImage uri={uri} style={styles.image} />
            {i === 0 && (
              <View style={styles.cover}>
                <AppText variant="caption" color={colors.textInverse}>
                  Cover
                </AppText>
              </View>
            )}
            <Pressable onPress={() => onChange(value.filter((u) => u !== uri))} style={styles.remove} hitSlop={6} accessibilityLabel="Remove image">
              <Ionicons name="close" size={14} color={colors.textInverse} />
            </Pressable>
          </Pressable>
        ))}
        {remaining > 0 && (
          <Pressable onPress={add} disabled={upload.isPending} style={[styles.tile, styles.add]}>
            {upload.isPending ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <>
                <Ionicons name="camera-outline" size={24} color={colors.primary} />
                <AppText variant="caption" color={colors.primary}>
                  Add photo
                </AppText>
              </>
            )}
          </Pressable>
        )}
      </ScrollView>
      {value.length > 1 && (
        <AppText variant="caption" color={colors.textMuted} style={{ marginTop: 4 }}>
          Long-press an image to make it the cover
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { width: 88, height: 88, borderRadius: radius.md, overflow: "hidden" },
  image: { width: "100%", height: "100%" },
  add: { borderWidth: 1.5, borderStyle: "dashed", borderColor: colors.primary, alignItems: "center", justifyContent: "center", gap: 2, backgroundColor: colors.primarySoft },
  remove: { position: "absolute", top: 4, right: 4, width: 22, height: 22, borderRadius: 11, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center" },
  cover: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "rgba(15,157,88,0.85)", alignItems: "center", paddingVertical: 2 },
});
