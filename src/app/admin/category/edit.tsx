import { useLayoutEffect, useMemo, useState } from "react";

import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { Button, ErrorView, LoadingView, Screen, SwitchRow, TextField, confirm } from "@/components/ui";
import { FormSection, SelectField } from "@/features/admin/components/FormControls";
import { ImageManager } from "@/features/admin/components/ImageManager";
import { useDeleteCategory, useSaveCategory } from "@/features/admin/hooks";
import { useCategories } from "@/features/catalog/hooks";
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

const parentIdOf = (c?: Category) => (c?.parent ? (typeof c.parent === "object" ? c.parent._id : c.parent) : "");

function CategoryForm({ id, initial, all }: { id?: string; initial?: Category; all: Category[] }) {
  const navigation = useNavigation();
  const save = useSaveCategory();
  const remove = useDeleteCategory();

  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [image, setImage] = useState<string[]>(initial?.image ? [initial.image] : []);
  const [parent, setParent] = useState<string>(parentIdOf(initial));
  const [sortOrder, setSortOrder] = useState(String(initial?.sortOrder ?? 0));
  const [isFeatured, setFeatured] = useState(initial?.isFeatured ?? false);
  const [active, setActive] = useState(initial ? initial.status === "active" : true);
  const [error, setError] = useState<string>();

  useLayoutEffect(() => {
    navigation.setOptions({ title: id ? "Edit category" : "New category" });
  }, [navigation, id]);

  // Only top-level categories can be parents (two-level tree)
  const parentOptions = useMemo(
    () => [{ label: "None (top level)", value: "" }, ...all.filter((c) => !c.parent && c._id !== id).map((c) => ({ label: c.name, value: c._id }))],
    [all, id]
  );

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
        <SelectField label="Parent category" value={parent} options={parentOptions} onChange={setParent} />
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
