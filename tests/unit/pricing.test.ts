import { describe, expect, it } from "vitest";
import { products } from "@/config/demo-data";
import {
  cartLineKey,
} from "@/stores/cart-store";
import {
  defaultModifiers,
  quoteCart,
  unitPrice,
  validateModifiers,
  ModifierValidationError,
} from "@/services/catalog/pricing";

const manicure = products.find((p) => p.name === "Manicure")!;
const balayage = products.find((p) => p.name === "Balayage")!;
const taxBps = 887;

describe("authoritative catalog pricing", () => {
  it("uses base service price in integer cents when there are no modifiers", () => {
    expect(unitPrice(manicure, [])).toBe(manicure.basePriceCents);
  });

  it("accepts an empty modifier list when none are required", () => {
    expect(() => validateModifiers(manicure, [])).not.toThrow();
    expect(defaultModifiers(manicure)).toEqual([]);
  });

  it("rejects unknown modifier groups", () => {
    expect(() =>
      unitPrice(manicure, [{ groupId: "size", optionId: "large" }]),
    ).toThrow(ModifierValidationError);
  });

  it("never accepts sold out items in a quote", () => {
    const sold = { ...manicure, isAvailable: false };
    const catalog = products.map((p) => (p.id === manicure.id ? sold : p));
    expect(() =>
      quoteCart(
        [
          {
            key: "x",
            productId: sold.id,
            quantity: 1,
            modifiers: [],
            instructions: "",
          },
        ],
        catalog,
        taxBps,
      ),
    ).toThrow("no longer available");
  });

  it("recalculates totals and tax independently of client totals", () => {
    const quote = quoteCart(
      [
        {
          key: "a",
          productId: manicure.id,
          quantity: 2,
          modifiers: [],
          instructions: "",
        },
      ],
      products,
      taxBps,
    );
    const subtotal = manicure.basePriceCents * 2;
    expect(quote.subtotalCents).toBe(subtotal);
    expect(quote.taxCents).toBe(Math.round(subtotal * taxBps / 10000));
    expect(quote.totalCents).toBe(subtotal + quote.taxCents);
  });

  it("caps discounts and rejects invalid quantities", () => {
    const line = {
      key: "a",
      productId: balayage.id,
      quantity: 1,
      modifiers: [],
      instructions: "",
    };
    const subtotal = balayage.basePriceCents;
    expect(quoteCart([line], products, 0, 0, 99999).totalCents).toBe(0);
    expect(() => quoteCart([{ ...line, quantity: 0 }], products, 0)).toThrow();
  });
});

describe("cart line identity", () => {
  it("merges equivalent selections regardless of order", () => {
    const mods = defaultModifiers(manicure);
    expect(cartLineKey(manicure.id, mods, "complimentary")).toBe(
      cartLineKey(manicure.id, [...mods].reverse(), "complimentary"),
    );
  });

  it("keeps instructions separate for the same service", () => {
    const mods = defaultModifiers(manicure);
    expect(cartLineKey(manicure.id, mods, "a")).not.toBe(
      cartLineKey(manicure.id, mods, "b"),
    );
  });
});