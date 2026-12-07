import { useLayoutEffect, useState } from "react";
import { View } from "react-native";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { Banner, Button, Chip, Screen, SwitchRow, TextField, toast } from "@/components/ui";
import { useAddresses, useSaveAddress } from "@/features/account/hooks";
import { getErrorMessage } from "@/api/client";
import { useCurrentUser } from "@/store/authStore";
import { spacing } from "@/theme";
import { hasErrors, validate, validators, type Errors } from "@/utils/validation";
import type { AddressInput } from "@/types/api";

const LABELS = ["Home", "Office", "Other"];
/* We deliver in one city only; the backend refuses addresses anywhere else */
const DELIVERY_CITY = "Pano Akil";
const DELIVERY_PROVINCE = "Sindh";

export default function AddressFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const navigation = useNavigation();
  const user = useCurrentUser();
  const existing = (useAddresses().data ?? user?.addresses)?.find((a) => a._id === id);
  const save = useSaveAddress();

  const [form, setForm] = useState<AddressInput>(() => ({
    label: existing?.label ?? "Home",
    fullName: existing?.fullName ?? user?.name ?? "",
    phone: existing?.phone ?? user?.phone ?? "",
    addressLine: existing?.addressLine ?? "",
    area: existing?.area ?? "",
    city: DELIVERY_CITY,
    province: existing?.province || DELIVERY_PROVINCE,
    postalCode: existing?.postalCode ?? "",
    landmark: existing?.landmark ?? "",
    isDefault: existing?.isDefault ?? !user?.addresses?.length,
  }));
  const [errors, setErrors] = useState<Errors<AddressInput>>({});

  useLayoutEffect(() => {
    navigation.setOptions({ title: id ? "Edit address" : "New address" });
  }, [navigation, id]);

  const set = <K extends keyof AddressInput>(k: K) => (v: AddressInput[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    const e = validate(form as unknown as Record<string, unknown>, {
      fullName: [validators.required("Full name")],
      phone: [validators.required("Phone"), validators.phone],
      addressLine: [validators.required("Address")],
      postalCode: [(v: string) => (v && !/^\d{5}$/.test(v) ? "Postal code must be 5 digits" : undefined)],
    });
    setErrors(e as Errors<AddressInput>);
    if (hasErrors(e)) return;

    const body = Object.fromEntries(
      Object.entries(form).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v])
    ) as unknown as AddressInput;
    save.mutate(
      { id, body },
      {
        onSuccess: () => {
          toast.success(id ? "Address updated" : "Address saved");
          router.back();
        },
      }
    );
  };

  return (
    <Screen scroll footer={<Button title={id ? "Save changes" : "Save address"} onPress={submit} loading={save.isPending} />}>
      {!!save.error && <Banner tone="danger" message={getErrorMessage(save.error)} style={{ marginBottom: spacing.lg }} />}
      {!!existing && existing.city !== DELIVERY_CITY && (
        <Banner
          tone="warning"
          message={`This address was in ${existing.city}. We now deliver only in ${DELIVERY_CITY}, so please update it before ordering.`}
          style={{ marginBottom: spacing.lg }}
        />
      )}

      <View style={{ flexDirection: "row", gap: spacing.sm, marginBottom: spacing.lg }}>
        {LABELS.map((l) => (
          <Chip key={l} label={l} icon={l === "Home" ? "home-outline" : l === "Office" ? "briefcase-outline" : "location-outline"} selected={form.label === l} onPress={() => set("label")(l)} />
        ))}
      </View>

      <TextField label="Full name" value={form.fullName} onChangeText={set("fullName")} error={errors.fullName} autoComplete="name" />
      <TextField label="Mobile number" placeholder="03XXXXXXXXX" keyboardType="phone-pad" value={form.phone} onChangeText={set("phone")} error={errors.phone} />
      <TextField
        label="House / street address"
        placeholder="House 12, Street 4, Block B"
        value={form.addressLine}
        onChangeText={set("addressLine")}
        error={errors.addressLine}
        autoComplete="street-address"
      />
      <TextField label="Area / mohalla (optional)" placeholder="e.g. Station Road" value={form.area} onChangeText={set("area")} />
      <TextField label="Nearby landmark (optional)" placeholder="e.g. Near Main Bazaar" value={form.landmark} onChangeText={set("landmark")} />
      <TextField label="City" value={DELIVERY_CITY} editable={false} hint={`We currently deliver only in ${DELIVERY_CITY}`} />
      <View style={{ flexDirection: "row", gap: spacing.md }}>
        <View style={{ flex: 1 }}>
          <TextField label="Province (optional)" value={form.province} onChangeText={set("province")} />
        </View>
        <View style={{ flex: 1 }}>
          <TextField label="Postal code" keyboardType="number-pad" maxLength={5} value={form.postalCode} onChangeText={set("postalCode")} error={errors.postalCode} />
        </View>
      </View>

      <SwitchRow title="Set as default address" subtitle="Used automatically at checkout" value={!!form.isDefault} onValueChange={set("isDefault")} />
    </Screen>
  );
}
