# Project memory

## Product intent & audience

- **Panadería**: two separate apps sharing one codebase — a customer-facing storefront and an admin panel.
- **Customer app** (`#/tienda`): catalog browsing, cart, order placement, and order status lookup. No admin link exposed.
- **Admin panel**: bakery operations — inventory, sales, customers, suppliers, reports. Receives customer orders as pending sales in Ventas module.
- Target users: bakery customers (storefront) and bakery owners/managers (admin).
- Seven admin modules: Panel Principal, Productos, Ventas, Inventario, Clientes, Proveedores, Reportes.

## Brand personality & voice

- Modern, elegant, warm, and professional — feels like a real commercial product.
- All UI text, labels, and messages in Spanish.

## Visual design & UX direction

- Color palette: beige, café (brown), white, cream and warm tones; Tailwind configured with custom bakery palette.
- Mobile-optimized layout; admin uses bottom navigation bar; storefront has its own header/footer ("Hecho con amor en Panadería").
- Card-based UI patterns; product cards show image, price, stock.
- Storefront: catalog with search and category filters; out-of-stock products marked and not orderable.
- Cart: add-to-cart button, quantity +/− controls, live total.
- Order form: customer name, phone, optional notes; confirmation shows order number.
- "Mis pedidos": lookup by phone number; statuses "En preparación" / "Listo / Entregado".
- Storefront includes bakery hours, location, and contact info.
- Admin reports include bar-chart (last 7 days) and progress-bar top-5 best sellers.
- Icons via lucide-react; shared UI components and toast notification context.

## Decisions, constraints & rationale

- App name is "Panadería"; location reads "Jalisco, México".
- Storefront and admin are fully separated — no admin link in customer view.
- Customer orders saved to database and surface in admin Ventas module as pending sales with customer name and phone.
- Database tables for orders/pedidos created in Supabase.
- Persistence via Supabase (database + env injection in hosted environment); data survives app restarts.
- Stack: Vite + React + Tailwind + lucide-react; `@/` path alias for imports.
- All buttons and forms must be functional — no decorative/dead buttons.
- Product photos provided via URL (no upload flow built yet).
- Example products seeded (Pan Francés, Conchas, Pasteles, Café de Olla, etc.).
- Build and typecheck must pass before delivery.

## Open questions & assumptions

- Currency assumed MXN (Mexican context) but not explicitly confirmed.
- Auth/user accounts not implemented — assumed single-operator admin; storefront customers identified by phone number only.
- User may request further per-module improvements incrementally; current build is the functional baseline.