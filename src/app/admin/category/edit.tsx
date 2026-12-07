import { useLayoutEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { Button, ErrorView, LoadingView, Screen, SwitchRow, TextField, confirm } from "@/components/ui";
import { FormSection, SelectField } from "@/features/admin/components/FormControls";
import { ImageManager } from "@/features/admin/components/ImageManager";
import { useDeleteCategory, useSaveCategory } from "@/features/admin/hooks";
import { useCategories } from "@/features/catalog/hooks";
import { toast } from "@/components/ui/Toast";
import { spacing } from "@/theme";
import type { Category } from "@/types/api";

export default function CategoryFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const categories = useCategories({ limit: 100 });

  if (categories.isLoading) return <LoadingView />;
  if (categories.error) return <ErrorView error={categories.error} onRetry={categories.refetch} />;
  const all = categories.data?.items ?? [];
  return <CategoryForm key={id ?? "new"} id={id} initial={all.find((c) => c._id === id)} all={all} />;
}

/* Dropdown value that opens the "create a new parent" field */
const NEW_PARENT = "__new__";

const parentIdOf = (c?: Category) => (c?.parent ? (typeof c.parent === "object" ? c.parent._id : c.parent) : "");

function CategoryForm({ id, initial, all }: { id?: string; initial?: Category; all: Category[] }) {
  const navigation = useNavigation();
  const save = useSaveCategory();
  const createParent = useSaveCategory();
  const remove = useDeleteCategory();

  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [image, setImage] = useState<string[]>(initial?.image ? [initial.image] : []);
  const [parent, setParent] = useState<string>(parentIdOf(initial));
  const [sortOrder, setSortOrder] = useState(String(initial?.sortOrder ?? 0));
  const [isFeatured, setFeatured] = useState(initial?.isFeatured ?? false);
  const [active, setActive] = useState(initial ? initial.status === "active" : true);
  const [error, setError] = useState<string>();
  const [newParent, setNewParent] = useState<string | null>(null); // null = field hidden
  const [newParentError, setNewParentError] = useState<string>();

  useLayoutEffect(() => {
    navigation.setOptions({ title: id ? "Edit category" : "New category" });
  }, [navigation, id]);

  // Only top-level categories can be parents (two-level tree)
  const parentOptions = useMemo(
    () => [
      { label: "None (top level)", value: "" },
      ...all.filter((c) => !c.parent && c._id !== id).map((c) => ({ label: c.name, value: c._id })),
      { label: "+ Create new category", value: NEW_PARENT },
    ],
    [all, id]
  );

  const onParentChange = (value: string) => {
    if (value === NEW_PARENT) {
      setNewParent("");
      setNewParentError(undefined);
    } else {
      setParent(value);
      setNewParent(null);
    }
  };

  // Creates the parent (or picks it if that name already exists) and selects it
  const addParent = () => {
    const parentName = (newParent ?? "").trim();
    if (parentName.length < 2) return setNewParentError("Name must be at least 2 characters");
    const existing = all.find((c) => c.name.trim().toLowerCase() === parentName.toLowerCase());
    if (existing) {
      if (existing.parent) return setNewParentError(`"${existing.name}" already exists as a sub-category, so it can't be a parent`);
      if (existing._id === id) return setNewParentError("A category can't be its own parent");
      setParent(existing._id);
      setNewParent(null);
      toast.info(`"${existing.name}" already exists, so it has been selected`);
      return;
    }
    createParent.mutate(
      { body: { name: parentName, parent: null, status: "active" } },
      {
        onSuccess: (created) => {
          setParent(created._id);
          setNewParent(null);
        },
      }
    );
  };

  const submit = () => {
    if (name.trim().length < 2) return setError("Name must be at least 2 characters");
    setError(undefined);
    save.mutate(
      {
        id,
        body: {
          name: name.trim(),
          description: description.trim(),
          image: image[0] ?? "",
          parent: parent || null,
          sortOrder: Number(sortOrder) || 0,
          isFeatured,
          status: active ? "active" : "inactive",
        },
      },
      { onSuccess: () => router.back() }
    );
  };

  return (
    <Screen scroll contentStyle={{ gap: spacing.md }} footer={<Button title={id ? "Save changes" : "Create category"} onPress={submit} loading={save.isPending} />}>
      <FormSection title="Details">
        <ImageManager value={image} onChange={setImage} max={1} />
        <TextField label="Name" placeholder="e.g. Dairy & Eggs" value={name} onChangeText={setName} error={error} />
        <TextField label="Description (optional)" multiline value={description} onChangeText={setDescription} maxLength={300} />
        <SelectField label="Parent category" value={parent} options={parentOptions} onChange={onParentChange} />
        {newParent !== null && (
          <View style={{ marginTop: -spacing.sm, marginBottom: spacing.lg }}>
            <TextField
              label="New category name"
              placeholder="e.g. Cakes"
              value={newParent}
              onChangeText={(t) => {
                setNewParent(t);
                setNewParentError(undefined);
              }}
              error={newParentError}
              hint="It is created as a visible top-level category"
              autoFocus
              onSubmitEditing={addParent}
            />
            <View style={{ flexDirection: "row", gap: spacing.sm }}>
              <Button title="Cancel" variant="outline" size="sm" onPress={() => setNewParent(null)} style={{ flex: 1 }} />
              <Button title="Create & select" size="sm" icon="add" onPress={addParent} loading={createParent.isPending} style={{ flex: 1 }} />
            </View>
          </View>
        )}
        <TextField label="Sort order" keyboardType="number-pad" value={sortOrder} onChangeText={setSortOrder} hint="Lower numbers appear first" />
      </FormSection>
      <FormSection title="Visibility">
        <SwitchRow title="Visible in store" value={active} onValueChange={setActive} />
        <SwitchRow title="Featured" value={isFeatured} onValueChange={setFeatured} />
      </FormSection>
      {id && (
        <Button
          title="Delete category"
          variant="danger"
          icon="trash-outline"
          loading={remove.isPending}
          onPress={() =>
            confirm({
              title: "Delete category?",
              message: "Categories that still contain products or sub-categories can't be deleted.",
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
