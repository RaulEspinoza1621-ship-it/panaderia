# Project memory

## Product intent & audience

- **Panadería**: two connected apps sharing one Supabase database — customer storefront + independent admin panel at `/admin` (separate entry point, own build output; no longer hash-routed `#/admin`).
- **Customer app** (public, root): catalog browsing, search, category filters, cart, order placement, order status lookup ("Mis pedidos"), bakery info. Must not be modified going forward.
- **Admin app** (private, `/admin`): login screen, sidebar layout, order/sales/product/category/inventory/customer/supplier/report management, real-time order notifications.
- Target users: bakery customers; owner/manager via admin URL.

## Brand personality & voice

- Modern, elegant, warm, professional — like a real commercial product.
- All UI text, labels, and messages in Spanish.

## Visual design & UX direction

- Palette: beige, café (brown), white, cream; custom Tailwind bakery palette.
- Mobile-optimized; storefront has its own header/footer ("Hecho con amor en Panadería").
- Card-based product cards (image, price, stock); out-of-stock marked and not orderable.
- Cart: quantity +/−, live total. Order form: name, phone, optional notes; confirmation shows order number.
- "Mis pedidos": lookup by phone; statuses "En preparación" / "Listo / Entregado".
- Admin uses sidebar layout (previously bottom nav); dashboard has pending-orders alert, low-stock list, quick-access links; reports include 7-day bar chart and top-5 progress bars.
- Icons via lucide-react; shared UI components and toast notification context.
- No admin traces visible in the customer-facing app; admin route marked noindex.

## Decisions, constraints & rationale

- Two apps, one DB: customer order → admin Pedidos → mark attended → sale registered + inventory auto-deducted.
- **Auth now required for admin**: first access on login screen creates the admin account (email + password min 6 chars); anonymous clients only read catalog and place orders. Replaces prior "security through obscurity" assumption.
- Real-time notifications enabled in Supabase (admin sees new orders live).
- Admin modules: Pedidos (view pending, attend → sale + stock deduction, delete), Productos (CRUD + category management), Ventas (counter sales + history), Inventario (adjustments, low-stock alerts), Clientes, Proveedores, Reportes.
- Build config: each app must bundle into its own complete files with clear names (past failure: admin chunk cut off mid-build, ~61 bytes). Always verify admin login/realtime code present in emitted output.
- Product photos via URL; example products seeded; app location Jalisco, México; currency assumed MXN.
- All buttons/forms functional; build + typecheck must pass before delivery.
- Stack: Vite + React + Tailwind + lucide-react; `@/` path alias (per `.bolt/prompt` global instructions).

## Open questions & assumptions

- Public admin URL finalized only after deploy; expected as `/admin` on the app domain.
- Currency MXN not explicitly confirmed.
- Customer identity still phone-based only (no customer accounts).
- Customer app treated as frozen; only packaging/build fixes may touch shared config.