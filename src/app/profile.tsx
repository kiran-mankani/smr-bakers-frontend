import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { AppText, Banner, Button, Card, Chip, Screen, SwitchRow, TextField, toast } from "@/components/ui";
import { useUpdateProfile } from "@/features/account/hooks";
import { getErrorMessage } from "@/api/client";
import { useCurrentUser } from "@/store/authStore";
import { spacing } from "@/theme";
import { validators } from "@/utils/validation";
import type { User } from "@/types/api";

const GENDERS: { label: string; value: User["profile"]["gender"] }[] = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
  { label: "Other", value: "other" },
];

export default function EditProfileScreen() {
  const user = useCurrentUser()!;
  const update = useUpdateProfile();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [gender, setGender] = useState(user.profile?.gender ?? "");
  const [prefs, setPrefs] = useState(user.notificationPreferences ?? { orderUpdates: true, promotions: true });
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});

  const submit = () => {
    const e = {
      name: name.trim().length < 2 ? "Name must be at least 2 characters" : undefined,
      phone: validators.phone(phone.trim()),
    };
    setErrors(e);
    if (e.name || e.phone) return;
    update.mutate(
      { name: name.trim(), phone: phone.trim(), gender, notificationPreferences: prefs },
      {
        onSuccess: () => {
          toast.success("Profile updated");
          router.back();
        },
      }
    );
  };

  return (
    <Screen scroll footer={<Button title="Save changes" onPress={submit} loading={update.isPending} />} contentStyle={{ gap: spacing.lg }}>
      {!!update.error && <Banner tone="danger" message={getErrorMessage(update.error)} />}
      <Card>
        <TextField label="Full name" value={name} onChangeText={setName} error={errors.name} />
        <TextField label="Email" value={user.email} editable={false} hint="Email can't be changed" />
        <TextField label="Mobile number" placeholder="03XXXXXXXXX" keyboardType="phone-pad" value={phone} onChangeText={setPhone} error={errors.phone} />
        <AppText variant="smallBold" muted style={{ marginBottom: spacing.sm }}>
          Gender
        </AppText>
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          {GENDERS.map((g) => (
            <Chip key={g.value} label={g.label} selected={gender === g.value} onPress={() => setGender(gender === g.value ? "" : g.value)} />
          ))}
        </View>
      </Card>

      <Card>
        <AppText variant="h3" style={{ marginBottom: spacing.xs }}>
          Notifications
        </AppText>
        <SwitchRow
          title="Order updates"
          subtitle="Confirmation, packing and delivery alerts"
          value={prefs.orderUpdates}
          onValueChange={(v) => setPrefs((p) => ({ ...p, orderUpdates: v }))}
        />
        <SwitchRow
          title="Offers & promotions"
          subtitle="Deals, discounts and new arrivals"
          value={prefs.promotions}
          onValueChange={(v) => setPrefs((p) => ({ ...p, promotions: v }))}
        />
      </Card>
    </Screen>
  );
}
