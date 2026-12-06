import { useLayoutEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { AppText, Banner, Button, Chip, ErrorView, LoadingView, Screen, SwitchRow, TextField, confirm } from "@/components/ui";
import { FieldRow, FormSection, SelectField } from "@/features/admin/components/FormControls";
import { ImageManager } from "@/features/admin/components/ImageManager";
import { useDeleteProduct, useSaveProduct } from "@/features/admin/hooks";
import { useCategories, useProduct } from "@/features/catalog/hooks";
import { getErrorMessage } from "@/api/client";
import { colors, spacing } from "@/theme";
import { formatPrice } from "@/utils/format";
import { hasErrors, validate, validators } from "@/utils/validation";
import type { Product, ProductInput, ProductUnit } from "@/types/api";

const UNITS: ProductUnit[] = ["piece", "kg", "g", "l", "ml", "pack", "dozen", "box", "bottle"];

type FormState = {
  name: string;
  description: string;
  categoryId: string;
  brand: string;
  sku: string;
  barcode: string;
  price: string;
  costPrice: string;
  discount: string;
  unit: ProductUnit;
  unitValue: string;
  stock: string;
  lowStockThreshold: string;
  maxOrderQuantity: string;
  tags: string;
  images: string[];
  isFeatured: boolean;
  active: boolean;
};

const toForm = (p?: Product): FormState => ({
  name: p?.name ?? "",
  description: p?.description ?? "",
  categoryId: (typeof p?.categoryId === "object" ? p.categoryId._id : p?.categoryId) ?? "",
  brand: p?.brand ?? "",
  sku: p?.sku ?? "",
  barcode: p?.barcode ?? "",
  price: p ? String(p.price) : "",
  costPrice: p?.costPrice ? String(p.costPrice) : "",
  discount: p?.discount ? String(p.discount) : "",
  unit: p?.unit ?? "piece",
  unitValue: p ? String(p.unitValue) : "1",
  stock: p ? String(p.stock) : "",
  lowStockThreshold: p ? String(p.lowStockThreshold) : "5",
  maxOrderQuantity: p ? String(p.maxOrderQuantity) : "20",
  tags: p?.tags?.join(", ") ?? "",
  images: p?.images ?? [],
  isFeatured: p?.isFeatured ?? false,
  active: p ? p.status === "active" : true,
});

export default function ProductFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const product = useProduct(id);

  if (id && product.isLoading) return <LoadingView />;
  if (id && product.error) return <ErrorView error={product.error} onRetry={product.refetch} />;
  return <ProductForm key={id ?? "new"} id={id} initial={product.data} />;
}

function ProductForm({ id, initial }: { id?: string; initial?: Product }) {
  const navigation = useNavigation();
  const categories = useCategories({ limit: 100 });
  const save = useSaveProduct();
  const remove = useDeleteProduct();

  const [form, setForm] = useState<FormState>(() => toForm(initial));
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  useLayoutEffect(() => {
    navigation.setOptions({ title: id ? "Edit product" : "New product" });
  }, [navigation, id]);

  const categoryOptions = useMemo(
    () =>
      (categories.data?.items ?? []).map((c) => ({
        value: c._id,
        label: c.parent && typeof c.parent === "object" ? `${c.parent.name} › ${c.name}` : c.name,
      })),
    [categories.data]
  );

  const set = <K extends keyof FormState>(k: K) => (v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));
  const finalPrice = Number(form.price || 0) * (1 - Number(form.discount || 0) / 100);

  const submit = () => {
    const e = validate(form, {
      name: [validators.required("Name")],
      description: [validators.required("Description")],
      categoryId: [validators.required("Category")],
      price: [validators.positiveNumber("Price")],
      stock: [validators.nonNegativeInt("Stock")],
      discount: [(v: string) => (v && (Number(v) < 0 || Number(v) > 100) ? "Discount must be 0–100" : undefined)],
    });
    setErrors(e);
    if (hasErrors(e)) return;

    const body: ProductInput = {
      name: form.name.trim(),
      description: form.description.trim(),
      categoryId: form.categoryId,
      brand: form.brand.trim(),
      sku: form.sku.trim(),
      barcode: form.barcode.trim(),
      price: Number(form.price),
      costPrice: form.costPrice ? Number(form.costPrice) : 0,
      discount: form.discount ? Number(form.discount) : 0,
      unit: form.unit,
      unitValue: Number(form.unitValue) || 1,
      stock: Number(form.stock),
      lowStockThreshold: Number(form.lowStockThreshold) || 0,
      maxOrderQuantity: Number(form.maxOrderQuantity) || 1,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      images: form.images,
      isFeatured: form.isFeatured,
      status: form.active ? "active" : "inactive",
    };
    save.mutate({ id, body }, { onSuccess: () => router.back() });
  };

  const confirmDelete = () =>
    confirm({
      title: "Delete product?",
      message: "Products with sales history are hidden instead of deleted.",
      confirmText: "Delete",
      icon: "trash-outline",
      onConfirm: () => remove.mutate(id!, { onSuccess: () => router.back() }),
    });

  return (
    <Screen scroll contentStyle={{ gap: spacing.md }} footer={<Button title={id ? "Save changes" : "Create product"} onPress={submit} loading={save.isPending} />}>
      {!!save.error && <Banner tone="danger" message={getErrorMessage(save.error)} />}

      <FormSection title="Basics">
        <ImageManager value={form.images} onChange={set("images")} />
        <TextField label="Product name" placeholder="e.g. Olper's Full Cream Milk" value={form.name} onChangeText={set("name")} error={errors.name} />
        <TextField label="Description" multiline value={form.description} onChangeText={set("description")} error={errors.description} maxLength={2000} />
        <SelectField
          label="Category"
          value={form.categoryId}
          options={categoryOptions}
          onChange={set("categoryId")}
          placeholder={categories.isLoading ? "Loading…" : "Choose a category"}
          error={errors.categoryId}
        />
        <TextField label="Brand (optional)" value={form.brand} onChangeText={set("brand")} />
        <TextField label="Tags (comma separated)" placeholder="dairy, breakfast" value={form.tags} onChangeText={set("tags")} autoCapitalize="none" />
      </FormSection>

      <FormSection title="Pricing">
        <FieldRow>
          <TextField label="Price (Rs.)" keyboardType="decimal-pad" value={form.price} onChangeText={set("price")} error={errors.price} />
          <TextField label="Discount (%)" keyboardType="decimal-pad" value={form.discount} onChangeText={set("discount")} error={errors.discount} />
        </FieldRow>
        <TextField label="Cost price (Rs., private)" keyboardType="decimal-pad" value={form.costPrice} onChangeText={set("costPrice")} hint="Used for profit reports — never shown to customers" />
        {!!form.price && (
          <AppText variant="smallBold" color={colors.success} style={{ marginTop: -spacing.sm, marginBottom: spacing.lg }}>
            Customer pays {formatPrice(finalPrice)}
          </AppText>
        )}
      </FormSection>

      <FormSection title="Pack size">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginBottom: spacing.lg }}>
          {UNITS.map((u) => (
            <Chip key={u} label={u} selected={form.unit === u} onPress={() => set("unit")(u)} />
          ))}
        </View>
        <TextField label={`Quantity per pack (${form.unit})`} keyboardType="decimal-pad" value={form.unitValue} onChangeText={set("unitValue")} />
      </FormSection>

      <FormSection title="Inventory">
        <FieldRow>
          <TextField label="Stock" keyboardType="number-pad" value={form.stock} onChangeText={set("stock")} error={errors.stock} />
          <TextField label="Low-stock alert at" keyboardType="number-pad" value={form.lowStockThreshold} onChangeText={set("lowStockThreshold")} />
        </FieldRow>
        {id && (
          <AppText variant="caption" color={colors.textMuted} style={{ marginTop: -spacing.sm, marginBottom: spacing.md }}>
            Stock changes here are logged as an adjustment. Use Inventory for restocks.
          </AppText>
        )}
        <TextField label="Max per order" keyboardType="number-pad" value={form.maxOrderQuantity} onChangeText={set("maxOrderQuantity")} />
        <FieldRow>
          <TextField label="SKU (optional)" autoCapitalize="characters" value={form.sku} onChangeText={set("sku")} />
          <TextField label="Barcode (optional)" keyboardType="number-pad" value={form.barcode} onChangeText={set("barcode")} />
        </FieldRow>
      </FormSection>

      <FormSection title="Visibility">
        <SwitchRow title="Visible in store" subtitle="Hidden products can't be bought" value={form.active} onValueChange={set("active")} />
        <SwitchRow title="Featured" subtitle="Show on the home screen" value={form.isFeatured} onValueChange={set("isFeatured")} />
      </FormSection>

      {id && <Button title="Delete product" variant="danger" icon="trash-outline" onPress={confirmDelete} loading={remove.isPending} />}
    </Screen>
  );
}
