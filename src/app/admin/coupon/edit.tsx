import { useLayoutEffect, useState } from "react";
import { View } from "react-native";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { AppText, Button, Chip, ErrorView, LoadingView, Screen, SwitchRow, TextField, confirm } from "@/components/ui";
import { FieldRow, FormSection } from "@/features/admin/components/FormControls";
import { useCoupon, useDeleteCoupon, useSaveCoupon } from "@/features/admin/hooks";
import { colors, spacing } from "@/theme";
import { isoDateFromNow } from "@/utils/format";
import type { Coupon, CouponType } from "@/types/api";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export default function CouponFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = useCoupon(id);

  if (id && existing.isLoading) return <LoadingView />;
  if (id && existing.error) return <ErrorView error={existing.error} onRetry={existing.refetch} />;
  return <CouponForm key={id ?? "new"} id={id} initial={existing.data} />;
}

const toForm = (c?: Coupon) => ({
  code: c?.code ?? "",
  description: c?.description ?? "",
  type: (c?.type ?? "percentage") as CouponType,
  value: c ? String(c.value) : "",
  maxDiscount: c?.maxDiscount != null ? String(c.maxDiscount) : "",
  minOrderAmount: c?.minOrderAmount ? String(c.minOrderAmount) : "",
  startsAt: c?.startsAt?.slice(0, 10) ?? isoDateFromNow(0),
  expiresAt: c?.expiresAt.slice(0, 10) ?? isoDateFromNow(30),
  usageLimit: c?.usageLimit != null ? String(c.usageLimit) : "",
  perUserLimit: String(c?.perUserLimit ?? 1),
  isActive: c?.isActive ?? true,
});

function CouponForm({ id, initial }: { id?: string; initial?: Coupon }) {
  const navigation = useNavigation();
  const save = useSaveCoupon();
  const remove = useDeleteCoupon();

  const [f, setF] = useState(() => toForm(initial));
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const set = <K extends keyof typeof f>(k: K) => (v: (typeof f)[K]) => setF((s) => ({ ...s, [k]: v }));

  useLayoutEffect(() => {
    navigation.setOptions({ title: id ? "Edit coupon" : "New coupon" });
  }, [navigation, id]);

  const submit = () => {
    const e = {
      code: /^[A-Za-z0-9_-]{3,20}$/.test(f.code) ? undefined : "3–20 letters, numbers, - or _",
      value: Number(f.value) > 0 && (f.type === "fixed" || Number(f.value) <= 100) ? undefined : f.type === "percentage" ? "Enter 1–100" : "Enter an amount",
      expiresAt: DATE_RE.test(f.expiresAt) ? undefined : "Use YYYY-MM-DD",
      startsAt: DATE_RE.test(f.startsAt) ? undefined : "Use YYYY-MM-DD",
    };
    setErrors(e);
    if (Object.values(e).some(Boolean)) return;
    save.mutate(
      {
        id,
        body: {
          code: f.code.toUpperCase(),
          description: f.description.trim(),
          type: f.type,
          value: Number(f.value),
          maxDiscount: f.type === "percentage" && f.maxDiscount ? Number(f.maxDiscount) : null,
          minOrderAmount: Number(f.minOrderAmount) || 0,
          startsAt: new Date(f.startsAt).toISOString(),
          // end of the chosen day
          expiresAt: new Date(`${f.expiresAt}T23:59:59`).toISOString(),
          usageLimit: f.usageLimit ? Number(f.usageLimit) : null,
          perUserLimit: Number(f.perUserLimit) || 1,
          isActive: f.isActive,
        },
      },
      { onSuccess: () => router.back() }
    );
  };

  return (
    <Screen scroll contentStyle={{ gap: spacing.md }} footer={<Button title={id ? "Save changes" : "Create coupon"} onPress={submit} loading={save.isPending} />}>
      <FormSection title="Code">
        <TextField label="Coupon code" placeholder="WELCOME10" autoCapitalize="characters" value={f.code} onChangeText={(v) => set("code")(v.toUpperCase())} error={errors.code} />
        <TextField label="Description (optional)" placeholder="10% off your first order" value={f.description} onChangeText={set("description")} />
      </FormSection>

      <FormSection title="Discount">
        <View style={{ flexDirection: "row", gap: spacing.sm, marginBottom: spacing.lg }}>
          <Chip label="Percentage %" selected={f.type === "percentage"} onPress={() => set("type")("percentage")} />
          <Chip label="Fixed amount" selected={f.type === "fixed"} onPress={() => set("type")("fixed")} />
        </View>
        <FieldRow>
          <TextField label={f.type === "percentage" ? "Percent off" : "Rs. off"} keyboardType="decimal-pad" value={f.value} onChangeText={set("value")} error={errors.value} />
          {f.type === "percentage" ? (
            <TextField label="Max discount (Rs.)" keyboardType="decimal-pad" placeholder="No cap" value={f.maxDiscount} onChangeText={set("maxDiscount")} />
          ) : (
            <View />
          )}
        </FieldRow>
        <TextField label="Minimum order (Rs.)" keyboardType="decimal-pad" placeholder="0" value={f.minOrderAmount} onChangeText={set("minOrderAmount")} />
      </FormSection>

      <FormSection title="Validity">
        <FieldRow>
          <TextField label="Starts (YYYY-MM-DD)" value={f.startsAt} onChangeText={set("startsAt")} error={errors.startsAt} />
          <TextField label="Expires (YYYY-MM-DD)" value={f.expiresAt} onChangeText={set("expiresAt")} error={errors.expiresAt} />
        </FieldRow>
        <AppText variant="caption" color={colors.textMuted} style={{ marginTop: -spacing.sm, marginBottom: spacing.sm }}>
          Quick set expiry:
        </AppText>
        <View style={{ flexDirection: "row", gap: spacing.sm, marginBottom: spacing.lg }}>
          {[7, 14, 30, 90].map((d) => (
            <Chip key={d} label={`${d} days`} selected={f.expiresAt === isoDateFromNow(d)} onPress={() => set("expiresAt")(isoDateFromNow(d))} />
          ))}
        </View>
        <FieldRow>
          <TextField label="Total uses" keyboardType="number-pad" placeholder="Unlimited" value={f.usageLimit} onChangeText={set("usageLimit")} />
          <TextField label="Uses per customer" keyboardType="number-pad" value={f.perUserLimit} onChangeText={set("perUserLimit")} />
        </FieldRow>
        <SwitchRow title="Active" subtitle="Customers can apply this code" value={f.isActive} onValueChange={set("isActive")} />
      </FormSection>

      {id && (
        <Button
          title="Delete coupon"
          variant="danger"
          icon="trash-outline"
          loading={remove.isPending}
          onPress={() =>
            confirm({
              title: "Delete coupon?",
              message: "Used coupons are deactivated instead of deleted.",
              confirmText: "Delete",
              icon: "trash-outline",
              onConfirm: () => remove.mutate(id, { onSuccess: () => router.back() }),
            })
          }
        />
      )}
    </Screen>
  );
}
