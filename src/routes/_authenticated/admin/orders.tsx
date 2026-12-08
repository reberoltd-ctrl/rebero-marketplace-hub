import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ExternalLink, Loader2, MapPin, Phone, Search } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { CONDITION_LABEL, formatRwf } from "@/lib/format";
import { ORDER_STATUS_LABEL, ORDER_STATUSES, type OrderStatus } from "@/lib/orders";

export const Route = createFileRoute("/_authenticated/admin/orders")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Orders — REBERO Admin" },
      { name: "robots", content: "noindex" },
      { name: "description", content: "Review and manage REBERO customer orders." },
      { property: "og:title", content: "Orders — REBERO Admin" },
      { property: "og:description", content: "Review and manage REBERO customer orders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminOrders,
});

type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
type OrderItemRow = Database["public"]["Tables"]["order_items"]["Row"];
type AdminOrder = OrderRow & { items: OrderItemRow[] };

const badgeVariant: Record<OrderStatus, "warning" | "success" | "destructive" | "muted" | "accent"> = {
  pending: "warning",
  whatsapp_contacted: "accent",
  confirmed: "accent",
  processing: "accent",
  shipped: "accent",
  delivered: "success",
  cancelled: "destructive",
};

function AdminOrders() {
  const qc = useQueryClient();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OrderStatus | "all">("all");
  const { data = [], isLoading, error, refetch } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*, items:order_items(*)")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return (data ?? []) as unknown as AdminOrder[];
    },
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter((order) => {
      if (status !== "all" && order.status !== status) return false;
      if (!q) return true;
      return [order.order_number, order.customer_name, order.customer_phone, order.district, order.sector]
        .some((value) => value.toLowerCase().includes(q));
    });
  }, [data, query, status]);

  const updateStatus = async (id: string, next: OrderStatus) => {
    const { error } = await supabase.from("orders").update({ status: next }).eq("id", id);
    if (error) return void toast.error(error.message);
    toast.success("Order status updated");
    await qc.invalidateQueries({ queryKey: ["admin-orders"] });
  };

  const saveNotes = async (id: string, notes: string) => {
    const { error } = await supabase.from("orders").update({ admin_notes: notes.trim() || null }).eq("id", id);
    if (error) return void toast.error(error.message);
    toast.success("Order notes saved");
    await qc.invalidateQueries({ queryKey: ["admin-orders"] });
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Orders</h1>
      <p className="mt-1 text-sm text-muted-foreground">Every placed order is saved here automatically, newest first.</p>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search order, customer, phone or area" className="pl-9" />
        </div>
        <select aria-label="Filter orders by status" value={status} onChange={(e) => setStatus(e.target.value as OrderStatus | "all")} className="h-10 rounded-md border bg-background px-3 text-sm sm:w-48">
          <option value="all">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{ORDER_STATUS_LABEL[s]}</option>)}
        </select>
      </div>

      {error ? (
        <div className="mt-5 rounded-xl border bg-card p-8 text-center"><p className="text-sm text-destructive">Orders could not be loaded.</p><Button className="mt-4" variant="outline" onClick={() => void refetch()}>Try again</Button></div>
      ) : isLoading ? (
        <div className="mt-5 grid place-items-center rounded-xl border bg-card p-12"><Loader2 className="animate-spin text-primary" /><span className="mt-2 text-sm text-muted-foreground">Loading orders…</span></div>
      ) : filtered.length === 0 ? (
        <div className="mt-5 rounded-xl border bg-card p-10 text-center text-sm text-muted-foreground">{data.length ? "No orders match your search." : "No orders have been placed yet."}</div>
      ) : (
        <div className="mt-5 space-y-4">
          {filtered.map((order) => <OrderCard key={order.id} order={order} onStatus={updateStatus} onSaveNotes={saveNotes} />)}
        </div>
      )}
    </div>
  );
}

function OrderCard({ order, onStatus, onSaveNotes }: {
  order: AdminOrder;
  onStatus: (id: string, status: OrderStatus) => Promise<void>;
  onSaveNotes: (id: string, notes: string) => Promise<void>;
}) {
  const [notes, setNotes] = useState(order.admin_notes ?? "");
  const [savingNotes, setSavingNotes] = useState(false);

  const save = async () => {
    setSavingNotes(true);
    await onSaveNotes(order.id, notes);
    setSavingNotes(false);
  };

  return (
    <article className="rounded-xl border bg-card p-4 md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-bold">{order.order_number}</h2>
            <Badge variant={badgeVariant[order.status]}>{ORDER_STATUS_LABEL[order.status]}</Badge>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{new Date(order.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</p>
        </div>
        <div className="text-right"><p className="text-xs text-muted-foreground">Total</p><p className="text-lg font-bold text-primary">{formatRwf(order.total_rwf)}</p></div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg bg-muted/40 p-4 text-sm">
          <h3 className="font-semibold">Customer & delivery</h3>
          <p className="mt-2 font-medium">{order.customer_name}</p>
          <a href={`tel:${order.customer_phone}`} className="mt-1 flex items-center gap-2 text-primary hover:underline"><Phone className="size-3.5" />{order.customer_phone}</a>
          <p className="mt-3 flex items-start gap-2 text-muted-foreground"><MapPin className="mt-0.5 size-4 shrink-0" /><span>{order.street}, {order.sector}, {order.district}</span></p>
          {order.instructions && <p className="mt-2 text-xs text-muted-foreground">Instructions: {order.instructions}</p>}
          {order.latitude != null && order.longitude != null && (
            <a href={`https://maps.google.com/?q=${order.latitude},${order.longitude}`} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline">Open GPS location <ExternalLink className="size-3" /></a>
          )}
        </div>

        <div className="rounded-lg bg-muted/40 p-4 text-sm">
          <h3 className="font-semibold">Items</h3>
          <ul className="mt-2 space-y-2">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-3">
                <div><p className="font-medium">{item.product_name}</p><p className="text-xs text-muted-foreground">{item.shop_name ?? "Shop"} · {CONDITION_LABEL[item.condition]} · {item.quantity} × {formatRwf(item.unit_price_rwf)}</p></div>
                <span className="shrink-0 font-medium">{formatRwf(item.line_total_rwf)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 space-y-1 border-t pt-2 text-xs text-muted-foreground"><div className="flex justify-between"><span>Subtotal</span><span>{formatRwf(order.subtotal_rwf)}</span></div><div className="flex justify-between"><span>Delivery</span><span>{formatRwf(order.delivery_fee_rwf)}</span></div></div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 border-t pt-4 md:grid-cols-[220px_1fr]">
        <div className="space-y-2">
          <Label htmlFor={`status-${order.id}`}>Order status</Label>
          <select id={`status-${order.id}`} value={order.status} onChange={(e) => void onStatus(order.id, e.target.value as OrderStatus)} className="h-10 w-full rounded-md border bg-background px-3 text-sm">
            {ORDER_STATUSES.map((s) => <option key={s} value={s}>{ORDER_STATUS_LABEL[s]}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor={`notes-${order.id}`}>Staff notes</Label>
          <Textarea id={`notes-${order.id}`} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} placeholder="Confirmation, payment or delivery notes" className="min-h-20" />
          <div className="flex justify-end"><Button type="button" size="sm" variant="outline" disabled={savingNotes} onClick={() => void save()}>{savingNotes && <Loader2 className="animate-spin" />}Save notes</Button></div>
        </div>
      </div>
    </article>
  );
}
