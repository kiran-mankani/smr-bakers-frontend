import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { AppText, Button, confirm, EmptyState, ErrorView, ListSkeleton, StickyFooter, toast } from "@/components/ui";
import { AddressCard } from "@/features/account/components/AddressCard";
import { useAddresses, useDeleteAddress, useSetDefaultAddress } from "@/features/account/hooks";
import { getErrorMessage } from "@/api/client";
import { colors, radius, spacing, layout, pageContainer } from "@/theme";
import type { Address } from "@/types/api";

const MAX_ADDRESSES = 5;

export default function AddressesScreen() {
  const q = useAddresses();
  const remove = useDeleteAddress();
  const setDefault = useSetDefaultAddress();

  const onError = (e: unknown) => toast.error(getErrorMessage(e));

  const editAddress = (a: Address) => router.push({ pathname: "/addresses/edit", params: { id: a._id } });

  const deleteAddress = (a: Address) =>
    confirm({
      title: "Delete address?",
      message: [a.label || "Address", [a.addressLine, a.city].filter(Boolean).join(", ")].join(" — "),
      confirmText: "Delete",
      icon: "trash-outline",
      onConfirm: () => remove.mutate(a._id, { onSuccess: () => toast.success("Address deleted"), onError }),
    });

  if (q.isLoading) return <ListSkeleton rows={3} />;
  if (q.error) return <ErrorView error={q.error} onRetry={q.refetch} />;
  const list = q.data ?? [];

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={list}
        keyExtractor={(a) => a._id}
        contentContainerStyle={{ ...pageContainer(layout.readableWidth), padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
        renderItem={({ item }) => (
          <AddressCard
            address={item}
            right={
              <View style={styles.actions}>
                <Pressable
                  onPress={() => editAddress(item)}
                  hitSlop={6}
                  style={({ pressed }) => [styles.action, { backgroundColor: colors.primarySoft }, pressed && { opacity: 0.7 }]}
                  accessibilityLabel="Edit address"
                >
                  <Ionicons name="create-outline" size={18} color={colors.primary} />
                </Pressable>
                <Pressable
                  onPress={() => deleteAddress(item)}
                  disabled={remove.isPending}
                  hitSlop={6}
                  style={({ pressed }) => [styles.action, { backgroundColor: colors.dangerSoft }, pressed && { opacity: 0.7 }]}
                  accessibilityLabel="Delete address"
                >
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                </Pressable>
              </View>
            }
            footer={
              !item.isDefault && (
                <Pressable
                  onPress={() => setDefault.mutate(item._id, { onError })}
                  disabled={setDefault.isPending}
                  hitSlop={6}
                  style={{ alignSelf: "flex-start", marginTop: spacing.xs }}
                >
                  <AppText variant="smallBold" color={colors.primary}>
                    Set as default
                  </AppText>
                </Pressable>
              )
            }
          />
        )}
        ListEmptyComponent={<EmptyState icon="location-outline" title="No saved addresses" message="Add your home or office address for faster checkout." />}
        ListFooterComponent={
          list.length >= MAX_ADDRESSES ? (
            <AppText variant="small" muted align="center">
              You can save up to {MAX_ADDRESSES} addresses.
            </AppText>
          ) : undefined
        }
      />
      {list.length < MAX_ADDRESSES && (
        <StickyFooter>
          <Button title="Add new address" icon="add" onPress={() => router.push("/addresses/edit")} />
        </StickyFooter>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: "row", gap: spacing.sm },
  action: { width: 36, height: 36, borderRadius: radius.md, alignItems: "center", justifyContent: "center" },
});
