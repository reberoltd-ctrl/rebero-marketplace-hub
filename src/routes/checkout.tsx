import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Loader2, LocateFixed, MessageCircle, ShoppingCart, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { cart, useCart } from "@/lib/cart";
import { cldUrl } from "@/lib/cloudinary";
import { formatRwf, isValidRwandaPhone } from "@/lib/format";
import { buildOrderMessage, orderTotals, whatsappUrl, type OrderCustomer, type PlacedOrder } from "@/lib/orders";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/checkout")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Checkout — REBERO" },
      { name: "robots", content: "noindex" },
      { name: "description", content: "Enter your delivery details and confirm your REBERO order on WhatsApp." },
      { property: "og:title", content: "Checkout — REBERO" },
      { property: "og:description", content: "Confirm your REBERO order on WhatsApp." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CheckoutPage,
});

const FORM_KEY = "rebero_checkout_v1";
type Form = { district: string; sector: string; street: string; instructions: string; name: string; phone: string; lat: number | null; lng: number | null };
const EMPTY_FORM: Form = { district: "", sector: "", street: "", instructions: "", name: "", phone: "", lat: null, lng: null };

function CheckoutPage() {
  const items = useCart();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState<Form>(EMPTY_FORM);
  const [ready, setReady] = useState(false);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const keyRef = useRef<string>("");

  const { data: config } = useQuery({
    queryKey: ["checkout-config"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("checkout_config");
      if (error) throw error;
      const c = data as { whatsapp?: string; delivery_fee_rwf?: number };
      return { whatsapp: c.whatsapp ?? "", fee: Number(c.delivery_fee_rwf ?? 0) };
    },
  });
  const { data: districts } = useQuery({
    queryKey: ["districts"],
    queryFn: async () => {
      const { data } = await supabase.from("districts").select("name, province").eq("is_active", true).order("sort_order").order("name");
      return data ?? [];
    },
  });

  // Restore saved details so leaving checkout keeps them.
  useEffect(() => {
    try { setForm({ ...EMPTY_FORM, ...(JSON.parse(localStorage.getItem(FORM_KEY) ?? "{}") as Partial<Form>) }); } catch { /* ignore */ }
    keyRef.current = crypto.randomUUID();
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(FORM_KEY, JSON.stringify(form)); }, [form, ready]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));
  const totals = orderTotals(items, config?.fee ?? 0);

  const locate = () => {
    if (!("geolocation" in navigator)) return void toast.error("Your device doesn't support location.");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (p) => { setForm((f) => ({ ...f, lat: p.coords.latitude, lng: p.coords.longitude })); setLocating(false); toast.success("Location added"); },
      () => { setLocating(false); toast.error("Location permission was not given. Please type your address."); },
      { enableHighAccuracy: true, timeout: 15000 },
    );
  };

  const placeOrder = async () => {
    if (submitting) return;
    if (!form.district || form.sector.trim().length < 2 || form.street.trim().length < 2) return void toast.error("Please complete your delivery address.");
    if (form.name.trim().length < 2) return void toast.error("Please enter your full name.");
    if (!isValidRwandaPhone(form.phone)) return void toast.error("Enter a valid Rwandan phone number, e.g. 078 123 4567.");
    if (!config?.whatsapp) return void toast.error("Ordering is not available right now. Please try again later.");
    setSubmitting(true);
    const win = window.open("", "_blank");
    const { data, error } = await supabase.rpc("place_order", {
      _idempotency_key: keyRef.current,
      _customer_name: form.name.trim(),
      _customer_phone: form.phone.trim(),
      _district: form.district,
      _sector: form.sector.trim(),
      _street: form.street.trim(),
      _instructions: form.instructions.trim(),
      _latitude: form.lat as number,
      _longitude: form.lng as number,
      _items: items.map((i) => ({ product_id: i.productId, quantity: i.qty })),
    });
    if (error || !data) {
      win?.close();
      setSubmitting(false);
      return void toast.error(error?.message ?? "Could not place your order. Please try again.");
    }
    const order = data as unknown as PlacedOrder;
    const customer: OrderCustomer = {
      name: form.name.trim(), phone: form.phone.trim(), district: form.district, sector: form.sector.trim(), street: form.street.trim(),
      ...(form.instructions.trim() ? { instructions: form.instructions.trim() } : {}),
      ...(form.lat != null && form.lng != null ? { latitude: form.lat, longitude: form.lng } : {}),
    };
    const url = whatsappUrl(config.whatsapp, buildOrderMessage(order, customer));
    sessionStorage.setItem("rebero_last_order", JSON.stringify({ number: order.order_number, total: order.total_rwf, url }));
    cart.clear();
    localStorage.setItem(FORM_KEY, JSON.stringify({ ...form, instructions: "" }));
    if (win) win.location.href = url;
    void navigate({ to: "/order-success", search: { order: order.order_number } });
    if (!win) window.location.href = url;
  };

  if (ready && !items.length && !submitting) {
    return (
      <div className="container-page grid min-h-[50vh] place-items-center py-16 text-center">
        <div>
          <ShoppingCart className="mx-auto size-10 text-muted-foreground" />
          <h1 className="mt-4 text-2xl font-bold">Your cart is empty</h1>
          <Button asChild className="mt-6"><Link to="/search">Start shopping</Link></Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <h1 className="text-2xl font-bold md:text-3xl">Checkout</h1>
      {!user && <p className="mt-1 text-sm text-muted-foreground">No account needed. <Link to="/auth" search={{ mode: "signup" }} className="text-primary hover:underline">Create one</Link> if you'd like to.</p>}
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="rounded-xl border bg-card p-5">
            <h2 className="font-bold"><span className="text-primary">1.</span> Delivery address</h2>
            <Button type="button" variant="outline" className="mt-4 w-full sm:w-auto" onClick={locate} disabled={locating}>
              {locating ? <Loader2 className="animate-spin" /> : <LocateFixed />} {form.lat != null ? "Update my current location" : "Use my current location"}
            </Button>
            {form.lat != null && form.lng != null && (
              <p className="mt-2 text-xs text-muted-foreground">Location added ({form.lat.toFixed(5)}, {form.lng.toFixed(5)}). <button type="button" className="text-primary hover:underline" onClick={() => setForm((f) => ({ ...f, lat: null, lng: null }))}>Remove</button></p>
            )}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="district">District</Label>
                <select id="district" value={form.district} onChange={(e) => set("district", e.target.value)} className="h-10 w-full rounded-md border bg-background px-3 text-sm">
                  <option value="">Choose district</option>
                  {(districts ?? []).map((d) => <option key={d.name} value={d.name}>{d.name}</option>)}
                </select>
              </div>
              <div className="space-y-2"><Label htmlFor="sector">Sector</Label><Input id="sector" maxLength={80} value={form.sector} onChange={(e) => set("sector", e.target.value)} placeholder="e.g. Kimironko" /></div>
              <div className="space-y-2 sm:col-span-2"><Label htmlFor="street">Street / landmark</Label><Input id="street" maxLength={200} value={form.street} onChange={(e) => set("street", e.target.value)} placeholder="e.g. KG 11 Ave, near the market" /></div>
              <div className="space-y-2 sm:col-span-2"><Label htmlFor="instructions">Delivery instructions (optional)</Label><Textarea id="instructions" maxLength={500} value={form.instructions} onChange={(e) => set("instructions", e.target.value)} placeholder="Gate colour, best time to call…" /></div>
            </div>
          </section>
          <section className="rounded-xl border bg-card p-5">
            <h2 className="font-bold"><span className="text-primary">2.</span> Your details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="name">Full name</Label><Input id="name" maxLength={100} autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} /></div>
              <div className="space-y-2"><Label htmlFor="phone">Phone number</Label><Input id="phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="078 123 4567" /></div>
            </div>
          </section>
          <section className="rounded-xl border bg-card p-5">
            <h2 className="font-bold"><span className="text-primary">3.</span> Payment</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {["MTN MoMo", "Airtel Money"].map((m) => (
                <button key={m} type="button" disabled aria-disabled className="flex cursor-not-allowed items-center justify-between gap-2 rounded-lg border border-dashed border-primary/40 bg-primary/5 px-4 py-3 text-left text-sm opacity-80">
                  <span className="flex items-center gap-2 font-semibold"><Smartphone className="size-4 text-primary" /> {m}</span>
                  <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary">Coming Soon</span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-sm text-muted-foreground">Online payment isn't available yet. Orders are confirmed with you on WhatsApp, where payment and delivery are arranged.</p>
          </section>
        </div>
        <aside className="h-fit rounded-xl border bg-card p-5 lg:sticky lg:top-24">
          <h2 className="font-bold">Review your order</h2>
          <ul className="mt-4 divide-y">
            {items.map((i) => (
              <li key={i.productId} className="flex gap-3 py-3">
                <div className="size-14 shrink-0 overflow-hidden rounded-md bg-muted">{i.image && <img src={cldUrl(i.image, { width: 112, aspectRatio: "1:1" })} alt="" className="size-full object-cover" />}</div>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="line-clamp-2 font-medium">{i.name}</p>
                  <p className="text-xs text-muted-foreground">{i.qty} × {formatRwf(i.priceRwf)}</p>
                </div>
                <span className="text-sm font-semibold">{formatRwf(i.priceRwf * i.qty)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-2 border-t pt-3 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatRwf(totals.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd>{config ? formatRwf(totals.deliveryFee) : "…"}</dd></div>
            <div className="flex justify-between border-t pt-2 text-base font-bold"><dt>Total</dt><dd className="text-primary">{formatRwf(totals.total)}</dd></div>
          </dl>
          <Button className="mt-5 w-full" size="lg" onClick={placeOrder} disabled={submitting || !ready}>
            {submitting ? <Loader2 className="animate-spin" /> : <MessageCircle />} Place Order via WhatsApp
          </Button>
          <p className="mt-3 text-xs text-muted-foreground">Your order is saved first, then WhatsApp opens with all the details ready to send. Prices are checked again when you order.</p>
        </aside>
      </div>
    </div>
  );
}
