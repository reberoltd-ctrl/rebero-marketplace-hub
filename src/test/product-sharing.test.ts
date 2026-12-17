import { describe, expect, it } from "vitest";
import { pageHead } from "@/lib/seo";

describe("product sharing", () => {
  it("shows only the product and shop names while keeping search metadata", () => {
    const head = pageHead("Laptop Price in Rwanda | REBERO Store", "Laptop costs 500,000 RWF.", "/product/laptop", {
      shareTitle: "Laptop", shareDescription: "Electronics Shop",
    });
    expect(head.meta).toContainEqual({ property: "og:title", content: "Laptop" });
    expect(head.meta).toContainEqual({ property: "og:description", content: "Electronics Shop" });
    expect(head.meta).toContainEqual({ name: "twitter:title", content: "Laptop" });
    expect(head.meta).toContainEqual({ name: "twitter:description", content: "Electronics Shop" });
    expect(head.meta).toContainEqual({ name: "description", content: "Laptop costs 500,000 RWF." });
  });

  it("keeps the whole product photo instead of cropping it", () => {
    const head = pageHead("Laptop", "Shop", "/product/laptop", {
      fullImage: true,
      image: "https://res.cloudinary.com/ifjvmqup/image/upload/v1/rebero/products/laptop.jpg",
    });
    expect(head.meta).toContainEqual({ property: "og:image", content: "https://res.cloudinary.com/ifjvmqup/image/upload/f_jpg,q_auto,w_1200,c_limit/v1/rebero/products/laptop.jpg" });
    expect(head.meta).toContainEqual({ name: "twitter:image", content: "https://res.cloudinary.com/ifjvmqup/image/upload/f_jpg,q_auto,w_1200,c_limit/v1/rebero/products/laptop.jpg" });
  });
});