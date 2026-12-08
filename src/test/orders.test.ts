import { describe, expect, it } from "vitest";
import { buildOrderMessage, customerDetailsError, deliveryDetailsError, normalizeWhatsAppNumber, orderTotals } from "@/lib/orders";

describe("orders", () => {
  it("adds the delivery fee to the subtotal", () => {
    expect(orderTotals([{ priceRwf: 100000, qty: 2 }, { priceRwf: 5000, qty: 1 }], 2000)).toEqual({ subtotal: 205000, deliveryFee: 2000, total: 207000 });
  });
  it("charges no delivery for an empty cart", () => {
    expect(orderTotals([], 2000).total).toBe(0);
  });
  it("converts local Rwandan numbers for WhatsApp", () => {
    expect(normalizeWhatsAppNumber("078 123 4567")).toBe("250781234567");
    expect(normalizeWhatsAppNumber("+250 781 234 567")).toBe("250781234567");
  });
  it("requires a complete delivery address before customer details", () => {
    expect(deliveryDetailsError({ district: "Gasabo", sector: "", street: "KG 11 Ave" })).toBe("Please complete your delivery address.");
    expect(deliveryDetailsError({ district: "Gasabo", sector: "Kimironko", street: "KG 11 Ave" })).toBeNull();
  });
  it("requires a name and valid Rwandan phone before payment and review", () => {
    expect(customerDetailsError({ name: "Aline", phone: "123" })).toBe("Enter a valid Rwandan phone number, e.g. 078 123 4567.");
    expect(customerDetailsError({ name: "Aline", phone: "078 123 4567" })).toBeNull();
  });
  it("puts order number, GPS and total in the message", () => {
    const msg = buildOrderMessage(
      { order_number: "RB-1", subtotal_rwf: 10000, delivery_fee_rwf: 2000, total_rwf: 12000, items: [{ name: "Phone", condition: "used", unit_price_rwf: 10000, quantity: 1, line_total_rwf: 10000 }] },
      { name: "Aline", phone: "0781234567", district: "Gasabo", sector: "Kimironko", street: "KG 11 Ave", latitude: -1.95, longitude: 30.1 },
    );
    expect(msg).toContain("RB-1");
    expect(msg).toContain("-1.950000, 30.100000");
    expect(msg).toContain("Phone (Used)");
    expect(msg).toContain("Total: RWF 12,000");
  });
});
