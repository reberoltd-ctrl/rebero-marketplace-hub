import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, CheckCircle2, Copy, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatRwf } from "@/lib/format";

export const Route = createFileRoute("/order-success")({
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>) => ({ order: typeof s["order"] === "string" ? s["order"] : "" }),
  head: () => ({
    meta: [
      { title: "Order received — REBERO" },
      { name: "robots", content: "noindex" },
      { name: "description", content: "Your REBERO order has been received." },
      { property: "og:title", content: "Order received — REBERO" },
      { property: "og:description", content: "Your REBERO order has been received." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: OrderSuccess,
});

function OrderSuccess() {
  const { order } = Route.useSearch();
  const [copied, setCopied] = useState(false);
  const [last, setLast] = useState<{ number: string; total: number; url: string } | null>(null);
  useEffect(() => {
    setCopied(false);
    try { const v = JSON.parse(sessionStorage.getItem("rebero_last_order") ?? "null"); if (v?.number === order) setLast(v); } catch { /* ignore */ }
  }, [order]);
  async function copyOrderNumber() {
    if (!order) return;
    try {
      await navigator.clipboard.writeText(order);
      setCopied(true);
      toast.success("Order number copied");
    } catch {
      toast.error("Couldn't copy the order number. Please select and copy it manually.");
    }
  }
  return (
    <div className="container-page grid min-h-[60vh] place-items-center py-16 text-center">
      <div className="max-w-md">
        <CheckCircle2 className="mx-auto size-14 text-primary" />
        <h1 className="mt-4 text-2xl font-bold">Thank you! Your order is saved.</h1>
        <p className="mt-2 text-muted-foreground">Order number</p>
        <div className="flex items-center justify-center gap-2">
          <p className="min-w-0 break-all text-2xl font-extrabold text-primary">{order || "—"}</p>
          {order && <Button type="button" variant="ghost" size="icon" className="shrink-0" onClick={copyOrderNumber} aria-label="Copy order number" title={copied ? "Copied!" : "Copy order number"}>
            {copied ? <Check /> : <Copy />}
          </Button>}
        </div>
        {last && <p className="mt-1 text-sm text-muted-foreground">Total {formatRwf(last.total)}</p>}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {last && <Button asChild><a href={last.url} target="_blank" rel="noreferrer"><MessageCircle /> Open WhatsApp</a></Button>}
          <Button asChild variant="outline"><Link to="/search">Continue shopping</Link></Button>
        </div>
      </div>
    </div>
  );
}
