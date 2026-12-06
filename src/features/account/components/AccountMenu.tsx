import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { AppText, Avatar, Card, confirm, Divider, ListItem, toast } from "@/components/ui";
import { getErrorMessage } from "@/api/client";
import { useLogout } from "@/features/auth/hooks";
import { useCurrentUser } from "@/store/authStore";
import { colors, spacing } from "@/theme";
import { useUploadAvatar } from "../hooks";
import { pickImages } from "../usePickImage";

/* Profile header with tappable avatar — used by customer & admin account screens */
export function ProfileHeader() {
  const user = useCurrentUser();
  const upload = useUploadAvatar();

  const changeAvatar = async () => {
    const [img] = await pickImages({ square: true });
    if (!img) return;
    upload.mutate(img, {
      onSuccess: () => toast.success("Profile photo updated"),
      onError: (e) => toast.error(getErrorMessage(e)),
    });
  };

  if (!user) return null;
  return (
    <View style={styles.header}>
      <Pressable onPress={changeAvatar} accessibilityLabel="Change profile photo">
        <Avatar uri={user.profile?.profileImage} name={user.name} size={72} />
        <View style={styles.camera}>
          {upload.isPending ? <ActivityIndicator size="small" color={colors.textInverse} /> : <Ionicons name="camera" size={14} color={colors.textInverse} />}
        </View>
      </Pressable>
      <View style={{ flex: 1 }}>
        <AppText variant="h2">{user.name}</AppText>
        <AppText variant="small" muted>
          {user.email}
        </AppText>
        {!!user.phone && (
          <AppText variant="small" muted>
            {user.phone}
          </AppText>
        )}
      </View>
      <Pressable onPress={() => router.push("/profile")} hitSlop={10} accessibilityLabel="Edit profile">
        <Ionicons name="create-outline" size={22} color={colors.primary} />
      </Pressable>
    </View>
  );
}

/* Security + sign-out block shared by both roles.
   Only customers can delete their account (admins are managed on the server). */
export function SessionMenu({ allowDelete = false }: { allowDelete?: boolean }) {
  const logout = useLogout();
  const askSignOut = (allDevices: boolean) =>
    confirm({
      title: allDevices ? "Sign out everywhere?" : "Sign out?",
      message: allDevices ? "You'll be signed out on all your devices." : "You can sign back in any time.",
      confirmText: "Sign out",
      icon: "log-out-outline",
      onConfirm: () => logout.mutate({ allDevices }),
    });

  return (
    <Card padded={false} style={{ overflow: "hidden" }}>
      {/* Customers sign in with an email code, so only staff have a password */}
      {!allowDelete && (
        <>
          <ListItem icon="key-outline" title="Change password" onPress={() => router.push("/change-password")} />
          <Divider />
        </>
      )}
      <ListItem icon="phone-portrait-outline" title="Sign out of all devices" onPress={() => askSignOut(true)} />
      <Divider />
      <ListItem icon="log-out-outline" title="Sign out" destructive onPress={() => askSignOut(false)} showChevron={false} />
      {allowDelete && (
        <>
          <Divider />
          <ListItem icon="trash-outline" title="Delete account" destructive onPress={() => router.push("/delete-account")} />
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: spacing.lg },
  camera: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
});
