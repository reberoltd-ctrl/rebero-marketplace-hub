import { createFileRoute } from "@tanstack/react-router";
import { getRouterInstance } from "@tanstack/react-start";
import { isSitemapRouteIncluded, sitemapPathForLocation, sitemapStaticPaths, sitemapXML, type SitemapEntry } from "@/lib/sitemap";
import { SITE_URL } from "@/lib/seo";
import { publicClient } from "@/lib/public-client.server";

const BASE_URL = SITE_URL;
const PAGE = 1000;

// Pages through a public query to the end; any error fails the whole sitemap.
async function each<T>(query: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>, fn: (row: T) => void) {
  for (let offset = 0; ; ) {
    const { data, error } = await query(offset, offset + PAGE - 1);
    if (error) throw error;
    if (!data || data.length === 0) break;
    data.forEach(fn);
    offset += data.length;
  }
}

export const Route = createFileRoute("/sitemap.xml")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async () => {
        const router = await getRouterInstance();
        const entries: SitemapEntry[] = sitemapStaticPaths(router).map((path) => ({ path }));
        const sb = publicClient();
        const add = (routeId: string, to: string, slug: string) => {
          const location = router.buildLocation({ to, params: { slug }, search: () => ({}), hash: "" } as never);
          const path = sitemapPathForLocation(router, location, routeId);
          if (path) entries.push({ path });
        };
        if (isSitemapRouteIncluded(router.routesById["/category/$slug"])) {
          await each((a, b) => sb.from("categories").select("id, slug").eq("is_active", true).order("id").range(a, b), (r) => add("/category/$slug", "/category/$slug", r.slug));
        }
        // Demo shops/products are noindex, so they stay out of the sitemap.
        if (isSitemapRouteIncluded(router.routesById["/shop/$slug"])) {
          await each((a, b) => sb.from("shops").select("id, slug").eq("status", "approved").eq("is_demo", false).order("id").range(a, b), (r) => add("/shop/$slug", "/shop/$slug", r.slug));
        }
        if (isSitemapRouteIncluded(router.routesById["/product/$slug"])) {
          await each((a, b) => sb.from("products").select("id, slug, shop:shops!inner(status, is_demo)").eq("status", "approved").eq("shop.status", "approved").eq("shop.is_demo", false).order("id").range(a, b), (r) => add("/product/$slug", "/product/$slug", r.slug));
        }
        return new Response(sitemapXML(BASE_URL, entries), {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
