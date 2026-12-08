import { CONDITION_LABEL, formatRwf, isValidRwandaPhone, type ProductCondition } from "@/lib/format";

export function deliveryDetailsError(c: Pick<OrderCustomer, "district" | "sector" | "street">): string | null {
  if (!c.district || c.sector.trim().length < 2 || c.street.trim().length < 2) return "Please complete your delivery address.";
  return null;
}

export function customerDetailsError(c: Pick<OrderCustomer, "name" | "phone">): string | null {
  if (c.name.trim().length < 2) return "Please enter your full name.";
  if (!isValidRwandaPhone(c.phone)) return "Enter a valid Rwandan phone number, e.g. 078 123 4567.";
  return null;
}

export const ORDER_STATUSES = ["pending", "whatsapp_contacted", "confirmed", "processing", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pending",
  whatsapp_contacted: "WhatsApp contacted",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export type OrderLine = { name: string; condition: ProductCondition; unit_price_rwf: number; quantity: number; line_total_rwf: number };
export type PlacedOrder = {
  order_number: string;
  subtotal_rwf: number;
  delivery_fee_rwf: number;
  total_rwf: number;
  items: OrderLine[];
  duplicate?: boolean;
};
export type OrderCustomer = {
  name: string;
  phone: string;
  district: string;
  sector: string;
  street: string;
  instructions?: string;
  latitude?: number;
  longitude?: number;
};

/** Whole-franc totals: subtotal of lines plus a flat delivery fee (0 for an empty cart). */
export function orderTotals(lines: { priceRwf: number; qty: number }[], deliveryFeeRwf: number) {
  const subtotal = lines.reduce((n, l) => n + l.priceRwf * l.qty, 0);
  const fee = lines.length ? Math.max(0, Math.round(deliveryFeeRwf)) : 0;
  return { subtotal, deliveryFee: fee, total: subtotal + fee };
}

/** Digits-only international number for wa.me, Rwandan local numbers converted to 250…. */
export function normalizeWhatsAppNumber(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("0") && d.length === 10) d = `250${d.slice(1)}`;
  return d;
}

export function buildOrderMessage(order: PlacedOrder, c: OrderCustomer): string {
  const lines = [
    `*New REBERO order — ${order.order_number}*`,
    "",
    "*Customer*",
    `Name: ${c.name}`,
    `Phone: ${c.phone}`,
    "",
    "*Delivery address*",
    `${c.street}, ${c.sector}, ${c.district}`,
  ];
  if (c.latitude != null && c.longitude != null) {
    lines.push(`GPS: ${c.latitude.toFixed(6)}, ${c.longitude.toFixed(6)}`, `Map: https://maps.google.com/?q=${c.latitude.toFixed(6)},${c.longitude.toFixed(6)}`);
  }
  lines.push("", "*Items*");
  order.items.forEach((i, n) => {
    lines.push(`${n + 1}. ${i.name} (${CONDITION_LABEL[i.condition]})`, `   ${i.quantity} × ${formatRwf(i.unit_price_rwf)} = ${formatRwf(i.line_total_rwf)}`);
  });
  lines.push("", `Subtotal: ${formatRwf(order.subtotal_rwf)}`, `Delivery: ${formatRwf(order.delivery_fee_rwf)}`, `*Total: ${formatRwf(order.total_rwf)}*`);
  if (c.instructions?.trim()) lines.push("", "*Instructions*", c.instructions.trim());
  lines.push("", "Please confirm my order. Thank you!");
  return lines.join("\n");
}

export function whatsappUrl(number: string, text: string): string {
  return `https://wa.me/${normalizeWhatsAppNumber(number)}?text=${encodeURIComponent(text)}`;
}
