# REBERO Roadmap

## Google SEO and product discovery
- [x] Dynamic metadata, real Product/Offer JSON-LD, canonical URLs and breadcrumbs
- [x] Public SSR category, shop catalogues (brand pages not built yet); preserve existing product URLs
- [x] Router-derived dynamic sitemap, robots and private-page noindex
- [ ] Original electronics buying guides — waiting on REBERO's own guide content
- [ ] Validate metadata, structured data, crawlability and mobile pages; document publishing and Search Console steps

## Stage 1–3 (done)
- [x] Database: roles, profiles, categories, districts, shops, products, images, wishlists, settings, audit log
- [x] Sign up / sign in (email + Google), password reset
- [x] Super Admin bootstrap (admin@rebero.rw, password from SUPER_ADMIN_INITIAL_PASSWORD) + forced password change
- [x] Storefront: header, homepage sections, product cards, search & filters, category pages
- [x] Product page with gallery, specs, share (WhatsApp/Facebook/copy), real product image in link previews, ?ref capture
- [x] Labelled sample products under a "REBERO Demo" shop (user asked)
- [x] Wishlist, customer account page
- [x] Seller application + seller dashboard (products with image upload, pending approval)
- [x] Homepage spotlight slideshow: seller requests, admin approval & scheduling (tested end-to-end)
- [x] Cloudinary for all photos (existing ones copied over, new uploads direct, optimised delivery)
- [x] Super Admin: overview from real data, approve sellers/products, categories, users & roles

## Later stages
- [ ] Two-factor sign-in for admins, login history, admin staff permissions
- [ ] Seller shop logo/cover upload, verification documents
- [ ] Cart, checkout, multi-seller orders, seller-managed delivery statuses
- [ ] Commission engine (2% seller / 1% affiliate, configurable) + tests
- [ ] Affiliate programme: applications, last-click attribution, dashboard, payouts
- [ ] Rwanda payments (MTN MoMo / Airtel Money) — needs provider credentials
- [ ] Reviews, notifications, support & disputes
- [ ] Subscriptions, ads/featured listings, reports & CSV export
- [ ] Kinyarwanda language, PWA, legal pages, docs

## Checkout & orders (in progress)
- [x] Orders database, guest checkout page, WhatsApp ordering, success page
- [x] Three-step checkout: delivery address, customer details, payment and final review
- [x] "Place order" saves the order, opens WhatsApp automatically and shows it in admin
- [ ] Delivery fee per district (user chose this; currently flat 2,000 RWF)
- [x] Admin orders page (statuses, notes, search); reports and settings fields still open
- [x] Browser test of all checkout steps, automatic WhatsApp opening, admin record and mobile layout
- [ ] Affiliate "Coming Soon" button

## Admin visitor & sharing analytics
- [x] Instrument existing product sharing actions without counting failed copies or cancelled native shares
- [ ] Display visitor and product sharing totals with period filters — Vercel website selected; waiting on permission for new tracking or the existing analytics service
