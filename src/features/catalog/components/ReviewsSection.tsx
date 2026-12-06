import { useState } from "react";
import { View } from "react-native";
import { AppText, Avatar, Banner, Button, Card, Divider, ProgressBar, Sheet, StarInput, Stars, TextField, toast } from "@/components/ui";
import { getErrorMessage } from "@/api/client";
import { useIsAuthenticated } from "@/store/authStore";
import { colors, spacing } from "@/theme";
import { timeAgo } from "@/utils/format";
import type { Product } from "@/types/api";
import { useAddReview, useProductReviews } from "../hooks";

export function ReviewsSection({ product }: { product: Product }) {
  const reviews = useProductReviews(product._id);
  const isAuthed = useIsAuthenticated();
  const [open, setOpen] = useState(false);
  const total = product.ratingCount;
  const dist = reviews.data?.distribution;

  return (
    <Card>
      <AppText variant="h3" style={{ marginBottom: spacing.md }}>
        Ratings & reviews
      </AppText>

      {total > 0 && dist ? (
        <View style={{ flexDirection: "row", gap: spacing.xl, alignItems: "center", marginBottom: spacing.md }}>
          <View style={{ alignItems: "center" }}>
            <AppText variant="display">{product.ratingAverage.toFixed(1)}</AppText>
            <Stars rating={product.ratingAverage} />
            <AppText variant="caption" color={colors.textMuted} style={{ marginTop: 2 }}>
              {total} rating{total === 1 ? "" : "s"}
            </AppText>
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            {(["5", "4", "3", "2", "1"] as const).map((s) => (
              <View key={s} style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
                <AppText variant="caption" style={{ width: 10 }}>
                  {s}
                </AppText>
                <View style={{ flex: 1 }}>
                  <ProgressBar progress={total ? dist[s] / total : 0} color={colors.star} />
                </View>
              </View>
            ))}
          </View>
        </View>
      ) : (
        <AppText muted style={{ marginBottom: spacing.md }}>
          No reviews yet. Bought this? Be the first to share your thoughts.
        </AppText>
      )}

      {reviews.data?.items.slice(0, 5).map((r) => (
        <View key={r._id}>
          <Divider />
          <View style={{ flexDirection: "row", gap: spacing.md, paddingVertical: spacing.md }}>
            <Avatar uri={r.userId?.profile?.profileImage} name={r.userId?.name} size={36} />
            <View style={{ flex: 1, gap: 2 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <AppText variant="smallBold">{r.userId?.name ?? "Customer"}</AppText>
                <AppText variant="caption" color={colors.textMuted}>
                  {timeAgo(r.createdAt)}
                </AppText>
              </View>
              <Stars rating={r.rating} size={12} />
              {!!r.comment && <AppText variant="small">{r.comment}</AppText>}
            </View>
          </View>
        </View>
      ))}

      {isAuthed && <Button title="Write a review" variant="outline" icon="create-outline" onPress={() => setOpen(true)} style={{ marginTop: spacing.sm }} />}

      <WriteReviewSheet productId={product._id} visible={open} onClose={() => setOpen(false)} />
    </Card>
  );
}

function WriteReviewSheet({ productId, visible, onClose }: { productId: string; visible: boolean; onClose: () => void }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const add = useAddReview(productId);

  return (
    <Sheet visible={visible} onClose={onClose} title="Rate this product">
      <View style={{ paddingHorizontal: spacing.lg, gap: spacing.lg }}>
        <Banner tone="info" message="Only customers who received this product can review it." />
        {!!add.error && <Banner tone="danger" message={getErrorMessage(add.error)} />}
        <View style={{ alignItems: "center" }}>
          <StarInput value={rating} onChange={setRating} />
        </View>
        <TextField placeholder="What did you like or dislike?" multiline value={comment} onChangeText={setComment} maxLength={1000} />
        <Button
          title="Submit review"
          disabled={!rating}
          loading={add.isPending}
          onPress={() =>
            add.mutate(
              { rating, comment: comment.trim() || undefined },
              {
                onSuccess: () => {
                  toast.success("Thanks for your review!");
                  setRating(0);
                  setComment("");
                  onClose();
                },
              }
            )
          }
        />
      </View>
    </Sheet>
  );
}
