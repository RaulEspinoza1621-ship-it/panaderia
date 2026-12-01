/*
# Tablas de pedidos de clientes (app pública)

Permite que los clientes de la tienda pública hagan pedidos desde
el catálogo, sin acceso a funciones de administración.

## 1. Tablas nuevas

### pedidos
- `id` (uuid, clave primaria)
- `nombre_cliente` (text, no nulo) — nombre que escribe el cliente
- `telefono` (text) — teléfono de contacto
- `notas` (text) — indicaciones adicionales del pedido
- `total` (numeric, no nulo)
- `estado` (text, no nulo, por defecto 'pendiente') — pendiente | atendido
- `created_at` (timestamptz)

### pedido_detalles
- `id` (uuid, clave primaria)
- `pedido_id` (uuid, referencia a pedidos, eliminación en cascada)
- `producto_id` (uuid, referencia a productos, eliminación en nulo)
- `nombre_producto` (text, no nulo) — copia del nombre por si el producto se elimina
- `cantidad` (integer, no nulo)
- `precio_unitario` (numeric, no nulo)
- `subtotal` (numeric, no nulo)

## 2. Seguridad
- RLS habilitado en ambas tablas.
- Permisos SELECT/INSERT para `anon, authenticated` (los clientes envían pedidos sin cuenta).
- Permisos UPDATE/DELETE solo para `authenticated` (el administrador gestiona los pedidos).
- Políticas separadas por verbo, sin FOR ALL.
*/

CREATE TABLE IF NOT EXISTS pedidos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre_cliente text NOT NULL,
  telefono text,
  notas text,
  total numeric NOT NULL DEFAULT 0,
  estado text NOT NULL DEFAULT 'pendiente',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pedido_detalles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_id uuid REFERENCES pedidos(id) ON DELETE CASCADE,
  producto_id uuid REFERENCES productos(id) ON DELETE SET NULL,
  nombre_producto text NOT NULL,
  cantidad integer NOT NULL,
  precio_unitario numeric NOT NULL,
  subtotal numeric NOT NULL
);

ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedido_detalles ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON pedidos TO anon, authenticated;
GRANT UPDATE, DELETE ON pedidos TO authenticated;
GRANT SELECT, INSERT ON pedido_detalles TO anon, authenticated;
GRANT UPDATE, DELETE ON pedido_detalles TO authenticated;

DROP POLICY IF EXISTS "select_pedidos" ON pedidos;
CREATE POLICY "select_pedidos" ON pedidos FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "insert_pedidos" ON pedidos;
CREATE POLICY "insert_pedidos" ON pedidos FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "update_pedidos" ON pedidos;
CREATE POLICY "update_pedidos" ON pedidos FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "delete_pedidos" ON pedidos;
CREATE POLICY "delete_pedidos" ON pedidos FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "select_pedido_detalles" ON pedido_detalles;
CREATE POLICY "select_pedido_detalles" ON pedido_detalles FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "insert_pedido_detalles" ON pedido_detalles;
CREATE POLICY "insert_pedido_detalles" ON pedido_detalles FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "update_pedido_detalles" ON pedido_detalles;
CREATE POLICY "update_pedido_detalles" ON pedido_detalles FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "delete_pedido_detalles" ON pedido_detalles;
CREATE POLICY "delete_pedido_detalles" ON pedido_detalles FOR DELETE TO authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_pedidos_created_at ON pedidos(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pedidos_estado ON pedidos(estado);
CREATE INDEX IF NOT EXISTS idx_pedido_detalles_pedido ON pedido_detalles(pedido_id);
