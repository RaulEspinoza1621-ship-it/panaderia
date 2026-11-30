# Project memory

## Product intent & audience

- **Panadería**: mobile-first web app (Spanish only) for bakery administration — inventory, sales, customers, suppliers, reports.
- Target users: bakery owners/managers needing a commercial-grade operational system, not a generic template.
- Seven core modules: Panel Principal, Productos, Ventas, Inventario, Clientes, Proveedores, Reportes.

## Brand personality & voice

- Modern, elegant, warm, and professional — feels like a real commercial product.
- All UI text, labels, and messages in Spanish.

## Visual design & UX direction

- Color palette: beige, café (brown), white, cream and warm tones; Tailwind configured with custom bakery palette.
- Mobile-optimized layout; bottom navigation bar for module access.
- Card-based UI patterns; product cards show image, price, stock.
- Quantity controls use +/− buttons; inventory alerts use yellow warning styling for low stock.
- Reports include bar-chart visualization (last 7 days) and progress-bar top-5 best sellers.
- Icons via lucide-react; shared UI components and toast notification context.
- Public storefront view exists alongside admin app; storefront has its own header and footer ("Hecho con amor en Panadería").

## Decisions, constraints & rationale

- App name is "Panadería" (previously "Panadería Chapala"); "Chapala" removed from location, now reads "Jalisco, México".
- Persistence via Supabase (database + env injection in hosted environment); data survives app restarts.
- Stack: Vite + React + Tailwind + lucide-react; `@/` path alias for imports.
- All buttons and forms must be functional — no decorative/dead buttons.
- Sales flow: selecting products → choosing quantities → auto subtotal/total → register sale (deducts inventory) → saved to history; optional customer association.
- Customers module shows purchase history and accumulated total.
- Example products seeded (Pan Francés, Conchas, Pasteles, Café de Olla, etc.).
- Build and typecheck must pass before delivery.

## Open questions & assumptions

- User will request per-module improvements incrementally; current build is the functional baseline.
- Product photos provided via URL (no upload flow built yet).
- Auth/user accounts not mentioned — assumed single-operator local admin use for now.
- Currency assumed MXN (Mexican context) but not explicitly confirmed.