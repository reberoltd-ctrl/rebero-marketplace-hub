import { fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ShareButtons } from "@/components/site/ShareButtons";

vi.mock("@/lib/auth", () => ({ useAuth: () => ({ roles: [], user: null }) }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

afterEach(() => { cleanup(); delete window.__lovableEvents; vi.restoreAllMocks(); });

function setup() {
  const track = vi.fn();
  window.__lovableEvents = { track };
  render(<ShareButtons slug="laptop" name="Laptop" shopName="Tech Shop" />);
  return track;
}

describe("product sharing tracking", () => {
  it("counts a successfully copied link once", async () => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: vi.fn().mockResolvedValue(undefined) } });
    const track = setup();
    fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
    await waitFor(() => expect(track).toHaveBeenCalledExactlyOnceWith("project.product_shared", { product_slug: "laptop", channel: "copy" }));
  });
  it("does not count a failed copy", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("Denied"));
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    const track = setup();
    fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledOnce());
    expect(track).not.toHaveBeenCalled();
  });
  it("counts native share completion but not cancellation", async () => {
    const share = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("Cancelled"));
    Object.defineProperty(navigator, "share", { configurable: true, value: share });
    const track = setup();
    fireEvent.click(screen.getByRole("button", { name: "More" }));
    await waitFor(() => expect(track).toHaveBeenCalledExactlyOnceWith("project.product_shared", { product_slug: "laptop", channel: "native" }));
    fireEvent.click(screen.getByRole("button", { name: "More" }));
    await waitFor(() => expect(share).toHaveBeenCalledTimes(2));
    expect(track).toHaveBeenCalledOnce();
  });
  it.each(["WhatsApp", "Facebook"])("counts opening %s sharing", (name) => {
    const track = setup();
    fireEvent.click(screen.getByRole("link", { name }));
    expect(track).toHaveBeenCalledExactlyOnceWith("project.product_shared", { product_slug: "laptop", channel: name.toLowerCase() });
  });
});