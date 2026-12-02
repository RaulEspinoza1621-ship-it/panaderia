# Project memory

## Product intent & audience

- **Panadería**: two connected apps sharing one Supabase database — a customer storefront and a private admin panel.
- **Customer app** (public, root/`#/tienda`): catalog browsing, search, category filters, cart, order placement, order status lookup ("Mis pedidos"), bakery info.
- **Admin app** (private `#/admin`): owner manages orders, sales, products, categories, inventory, customers, suppliers, reports.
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
- Admin dashboard shows pending-orders alert banner, low-stock products, and quick-access links.
- Icons via lucide-react; shared UI components and toast notification context.
- No admin buttons, links, or traces visible anywhere in the customer-facing app.

## Decisions, constraints & rationale

- Two separate apps sharing one database: customers order → orders appear in admin Pedidos → admin marks attended → sale registered + inventory auto-deducted.
- Admin **Pedidos module**: lists incoming customer orders (name, phone, notes, item details); actions: view pending, mark attended (triggers sale + inventory deduction), view attended, delete orders.
- Admin **Panel Principal**: today's sales, product count, pending-orders alert, low-stock alerts, quick-access links.
- Admin **Productos module**: full product CRUD (photo URL, price, stock) **plus category management** — create new catalog categories (e.g. "Bebidas frías") or delete existing ones; changes reflect immediately in customer storefront.
- Other admin modules: Ventas (direct counter sales + history), Inventario (stock adjustments + low-stock alerts), Clientes (registration + purchase history), Proveedores (contact + supplied products), Reportes (revenue, weekly chart, top-selling products).
- Customer orders saved to Supabase and surface in admin Pedidos; when attended, they become sales in Ventas with inventory updated.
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
- Admin app is now functionally complete; user may request further incremental improvements.