import { useState } from "react";
import { Banner, Button, Screen, TextField, toast } from "@/components/ui";
import { useChangePassword } from "@/features/account/hooks";
import { logout } from "@/features/auth/hooks";
import { getErrorMessage } from "@/api/client";
import { spacing } from "@/theme";
import { validators } from "@/utils/validation";

export default function ChangePasswordScreen() {
  const [oldPassword, setOld] = useState("");
  const [newPassword, setNew] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ old?: string; new?: string; confirm?: string }>({});
  const change = useChangePassword();

  const submit = () => {
    const e = {
      old: oldPassword ? undefined : "Enter your current password",
      new: validators.strongPassword(newPassword),
      confirm: confirm !== newPassword ? "Passwords don't match" : undefined,
    };
    setErrors(e);
    if (e.old || e.new || e.confirm) return;
    change.mutate(
      { oldPassword, newPassword },
      {
        // The backend invalidates all sessions → sign in again with the new password
        onSuccess: async (r) => {
          toast.success(r.message);
          await logout();
        },
      }
    );
  };

  return (
    <Screen scroll footer={<Button title="Update password" onPress={submit} loading={change.isPending} />}>
      <Banner tone="info" message="For your security you'll be signed out and asked to log in with the new password." style={{ marginBottom: spacing.lg }} />
      {!!change.error && <Banner tone="danger" message={getErrorMessage(change.error)} style={{ marginBottom: spacing.lg }} />}
      <TextField label="Current password" password value={oldPassword} onChangeText={setOld} error={errors.old} />
      <TextField
        label="New password"
        password
        value={newPassword}
        onChangeText={setNew}
        error={errors.new}
        hint="8+ characters with upper & lower case, a number and a symbol"
        autoComplete="new-password"
      />
      <TextField label="Confirm new password" password value={confirm} onChangeText={setConfirm} error={errors.confirm} />
    </Screen>
  );
}
