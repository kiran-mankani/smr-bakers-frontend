import type { ProductUnit } from "@/types/api";

const numberFmt = new Intl.NumberFormat("en-PK", { maximumFractionDigits: 2 });

/* Rs. 1,250 */
export const formatPrice = (amount: number | null | undefined) => `Rs. ${numberFmt.format(Number(amount) || 0)}`;

/* Compact for dashboards: Rs. 12.5k / Rs. 1.2M */
export const formatCompactPrice = (amount: number) => {
  const n = Number(amount) || 0;
  if (Math.abs(n) >= 1_000_000) return `Rs. ${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1_000) return `Rs. ${(n / 1_000).toFixed(1)}k`;
  return formatPrice(n);
};

const UNIT_LABEL: Record<ProductUnit, string> = {
  piece: "pc",
  kg: "kg",
  g: "g",
  l: "L",
  ml: "ml",
  pack: "pack",
  dozen: "dozen",
  box: "box",
  bottle: "bottle",
};

/* "500 ml", "1 kg", "6 pc" */
export const formatUnit = (unit?: ProductUnit, unitValue?: number) => {
  if (!unit) return "";
  const v = unitValue ?? 1;
  return `${numberFmt.format(v)} ${UNIT_LABEL[unit] ?? unit}`;
};

export const formatDate = (iso?: string | Date | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" });
};

export const formatDateTime = (iso?: string | Date | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return `${formatDate(d)}, ${d.toLocaleTimeString("en-PK", { hour: "numeric", minute: "2-digit" })}`;
};

/* "just now", "5m ago", "3h ago", "2d ago", then a date */
export const timeAgo = (iso?: string | null) => {
  if (!iso) return "";
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 7 * 86400) return `${Math.floor(diff / 86400)}d ago`;
  return formatDate(iso);
};

export const initials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "?";

export const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

/* ISO date (YYYY-MM-DD) n days from today */
export const isoDateFromNow = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};
