# Project memory

## Product intent & audience

- **Panadería**: customer-facing bakery storefront app; admin panel exists but is hidden and private.
- Main app entry is the customer storefront (`#/tienda` or root). Customers see only the store.
- Customer features: catalog browsing, search, category filters, cart, order placement, order status lookup ("Mis pedidos"), bakery info (hours, location, contact).
- Admin panel lives at `#/admin` (private URL, not linked anywhere in customer UI). Used by owner to receive/manage orders, products, inventory, customers, suppliers, reports.
- Target users: bakery customers (primary); bakery owner/manager (via private admin URL).

## Brand personality & voice

- Modern, elegant, warm, professional — like a real commercial product.
- All UI text, labels, and messages in Spanish.

## Visual design & UX direction

- Color palette: beige, café (brown), white, cream, warm tones; custom Tailwind bakery palette.
- Mobile-optimized; storefront has its own header/footer ("Hecho con amor en Panadería").
- Card-based product cards (image, price, stock); out-of-stock marked and not orderable.
- Cart: add-to-cart, quantity +/−, live total.
- Order form: name, phone, optional notes; confirmation shows order number.
- "Mis pedidos": lookup by phone; statuses "En preparación" / "Listo / Entregado".
- Admin uses bottom navigation bar; reports include 7-day bar chart and top-5 progress bars.
- Icons via lucide-react; shared UI components and toast notification context.
- No admin buttons, links, or traces visible anywhere in the customer-facing app.

## Decisions, constraints & rationale

- App is **customer-only by design**; admin panel kept hidden at `#/admin` so the public app has no admin presence.
- Customer orders saved to Supabase and surface in admin Ventas as pending sales (name + phone).
- Stack: Vite + React + Tailwind + lucide-react; `@/` path alias for imports.
- App name "Panadería"; location "Jalisco, México".
- All buttons/forms functional — no decorative/dead buttons.
- Product photos via URL (no upload flow).
- Example products seeded (Pan Francés, Conchas, Pasteles, Café de Olla, etc.).
- Build and typecheck must pass before delivery.

## Open questions & assumptions

- Currency assumed MXN; not explicitly confirmed.
- No auth/user accounts — single-operator admin via private URL; customers identified by phone only.
- No access protection on `#/admin` — security through obscurity only.
- User may request further incremental improvements; current build is the functional baseline.