import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { AppText, Banner, Button, Card, Chip, Screen, TextField, toast, confirm } from "@/components/ui";
import { useBroadcast } from "@/features/admin/hooks";
import { colors, radius, spacing } from "@/theme";

export default function BroadcastScreen() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [image, setImage] = useState("");
  const [audience, setAudience] = useState<"customers" | "all">("customers");
  const broadcast = useBroadcast();

  const valid = title.trim().length > 0 && body.trim().length > 0;

  const send = () =>
    confirm({
      title: "Send notification?",
      message: `This goes to ${audience === "all" ? "everyone" : "all customers"} who allow promotions.`,
      confirmText: "Send",
      destructive: false,
      icon: "send-outline",
      onConfirm: () =>
        broadcast.mutate(
          { title: title.trim(), body: body.trim(), image: image.trim() || undefined, audience },
          {
            onSuccess: (r) => {
              toast.success(`Sent to ${r.recipients} people`);
              router.back();
            },
          }
        ),
    });

  return (
    <Screen scroll contentStyle={{ gap: spacing.lg }} footer={<Button title="Send notification" icon="send" disabled={!valid} loading={broadcast.isPending} onPress={send} />}>
      <Banner tone="info" message="Customers who turned off promotions won't receive this. It also appears in their in-app inbox." />

      <Card>
        <TextField label="Title" placeholder="🍞 Fresh bread just arrived!" value={title} onChangeText={setTitle} maxLength={120} />
        <TextField label="Message" placeholder="Get 15% off all bakery items today only." multiline value={body} onChangeText={setBody} maxLength={500} />
        <TextField label="Image URL (optional)" placeholder="https://…" autoCapitalize="none" keyboardType="url" value={image} onChangeText={setImage} />
        <AppText variant="smallBold" muted style={{ marginBottom: spacing.sm }}>
          Audience
        </AppText>
        <View style={{ flexDirection: "row", gap: spacing.sm, marginBottom: spacing.md }}>
          <Chip label="Customers" icon="people-outline" selected={audience === "customers"} onPress={() => setAudience("customers")} />
          <Chip label="Everyone" icon="globe-outline" selected={audience === "all"} onPress={() => setAudience("all")} />
        </View>
      </Card>

      {/* Live preview */}
      <View>
        <AppText variant="smallBold" muted style={{ marginBottom: spacing.sm }}>
          Preview
        </AppText>
        <View style={{ flexDirection: "row", gap: spacing.md, backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.lg }}>
          <View style={{ width: 36, height: 36, borderRadius: radius.sm, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" }}>
            <Ionicons name="basket" size={20} color={colors.textInverse} />
          </View>
          <View style={{ flex: 1 }}>
            <AppText variant="bodyBold">{title || "Notification title"}</AppText>
            <AppText variant="small" muted>
              {body || "Your message will appear here."}
            </AppText>
          </View>
        </View>
      </View>
    </Screen>
  );
}
