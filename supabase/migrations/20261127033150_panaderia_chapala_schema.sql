/*
# Esquema de la base de datos para Panadería Chapala

Aplicación de administración de panadería (single-tenant, sin autenticación).
Todos los datos son compartidos/públicos para el usuario de la panadería.

## 1. Tablas nuevas

### categorias
- `id` (uuid, clave primaria)
- `nombre` (text, no nulo)
- `created_at` (timestamptz)

### productos
- `id` (uuid, clave primaria)
- `nombre` (text, no nulo)
- `categoria_id` (uuid, referencia a categorias, eliminación en cascada)
- `precio` (numeric, no nulo)
- `cantidad` (integer, no nulo, por defecto 0)
- `minimo` (integer, no nulo, por defecto 5) — umbral de existencias bajas
- `imagen_url` (text) — URL de la fotografía del producto
- `created_at` (timestamptz)

### clientes
- `id` (uuid, clave primaria)
- `nombre` (text, no nulo)
- `telefono` (text)
- `email` (text)
- `direccion` (text)
- `created_at` (timestamptz)

### proveedores
- `id` (uuid, clave primaria)
- `nombre` (text, no nulo)
- `telefono` (text)
- `productos_suministrados` (text) — descripción de los productos que provee
- `created_at` (timestamptz)

### ventas
- `id` (uuid, clave primaria)
- `cliente_id` (uuid, referencia a clientes, nullable, eliminación en nulo)
- `total` (numeric, no nulo)
- `created_at` (timestamptz)

### venta_detalles
- `id` (uuid, clave primaria)
- `venta_id` (uuid, referencia a ventas, eliminación en cascada)
- `producto_id` (uuid, referencia a productos, eliminación en nulo)
- `cantidad` (integer, no nulo)
- `precio_unitario` (numeric, no nulo)
- `subtotal` (numeric, no nulo)

## 2. Seguridad
- RLS habilitado en todas las tablas.
- Permisos CRUD para `anon, authenticated` en todas las tablas (aplicación single-tenant sin login).
- Las políticas permiten acceso total ya que los datos son intencionalmente compartidos.

## 3. Datos de ejemplo
- Categorías: Panes, Pasteles, Galletas, Postres, Bebidas
- Productos de ejemplo con existencias y precios.
- Un proveedor de ejemplo.
*/

CREATE TABLE IF NOT EXISTS categorias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS productos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  categoria_id uuid REFERENCES categorias(id) ON DELETE CASCADE,
  precio numeric NOT NULL DEFAULT 0,
  cantidad integer NOT NULL DEFAULT 0,
  minimo integer NOT NULL DEFAULT 5,
  imagen_url text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS clientes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  telefono text,
  email text,
  direccion text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS proveedores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  telefono text,
  productos_suministrados text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ventas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id uuid REFERENCES clientes(id) ON DELETE SET NULL,
  total numeric NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS venta_detalles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  venta_id uuid REFERENCES ventas(id) ON DELETE CASCADE,
  producto_id uuid REFERENCES productos(id) ON DELETE SET NULL,
  cantidad integer NOT NULL,
  precio_unitario numeric NOT NULL,
  subtotal numeric NOT NULL
);

-- Habilitar RLS
ALTER TABLE categorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE productos ENABLE ROW LEVEL SECURITY;
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE proveedores ENABLE ROW LEVEL SECURITY;
ALTER TABLE ventas ENABLE ROW LEVEL SECURITY;
ALTER TABLE venta_detalles ENABLE ROW LEVEL SECURITY;

-- Permisos
GRANT SELECT, INSERT, UPDATE, DELETE ON categorias TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON productos TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON clientes TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON proveedores TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ventas TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON venta_detalles TO anon, authenticated;

-- Políticas para categorias
DROP POLICY IF EXISTS "anon_select_categorias" ON categorias;
CREATE POLICY "anon_select_categorias" ON categorias FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_categorias" ON categorias;
CREATE POLICY "anon_insert_categorias" ON categorias FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_categorias" ON categorias;
CREATE POLICY "anon_update_categorias" ON categorias FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_categorias" ON categorias;
CREATE POLICY "anon_delete_categorias" ON categorias FOR DELETE TO anon, authenticated USING (true);

-- Políticas para productos
DROP POLICY IF EXISTS "anon_select_productos" ON productos;
CREATE POLICY "anon_select_productos" ON productos FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_productos" ON productos;
CREATE POLICY "anon_insert_productos" ON productos FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_productos" ON productos;
CREATE POLICY "anon_update_productos" ON productos FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_productos" ON productos;
CREATE POLICY "anon_delete_productos" ON productos FOR DELETE TO anon, authenticated USING (true);

-- Políticas para clientes
DROP POLICY IF EXISTS "anon_select_clientes" ON clientes;
CREATE POLICY "anon_select_clientes" ON clientes FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_clientes" ON clientes;
CREATE POLICY "anon_insert_clientes" ON clientes FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_clientes" ON clientes;
CREATE POLICY "anon_update_clientes" ON clientes FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_clientes" ON clientes;
CREATE POLICY "anon_delete_clientes" ON clientes FOR DELETE TO anon, authenticated USING (true);

-- Políticas para proveedores
DROP POLICY IF EXISTS "anon_select_proveedores" ON proveedores;
CREATE POLICY "anon_select_proveedores" ON proveedores FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_proveedores" ON proveedores;
CREATE POLICY "anon_insert_proveedores" ON proveedores FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_proveedores" ON proveedores;
CREATE POLICY "anon_update_proveedores" ON proveedores FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_proveedores" ON proveedores;
CREATE POLICY "anon_delete_proveedores" ON proveedores FOR DELETE TO anon, authenticated USING (true);

-- Políticas para ventas
DROP POLICY IF EXISTS "anon_select_ventas" ON ventas;
CREATE POLICY "anon_select_ventas" ON ventas FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_ventas" ON ventas;
CREATE POLICY "anon_insert_ventas" ON ventas FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_ventas" ON ventas;
CREATE POLICY "anon_update_ventas" ON ventas FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_ventas" ON ventas;
CREATE POLICY "anon_delete_ventas" ON ventas FOR DELETE TO anon, authenticated USING (true);

-- Políticas para venta_detalles
DROP POLICY IF EXISTS "anon_select_venta_detalles" ON venta_detalles;
CREATE POLICY "anon_select_venta_detalles" ON venta_detalles FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_venta_detalles" ON venta_detalles;
CREATE POLICY "anon_insert_venta_detalles" ON venta_detalles FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_venta_detalles" ON venta_detalles;
CREATE POLICY "anon_update_venta_detalles" ON venta_detalles FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_venta_detalles" ON venta_detalles;
CREATE POLICY "anon_delete_venta_detalles" ON venta_detalles FOR DELETE TO anon, authenticated USING (true);

-- Índices
CREATE INDEX IF NOT EXISTS idx_productos_categoria ON productos(categoria_id);
CREATE INDEX IF NOT EXISTS idx_ventas_created_at ON ventas(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ventas_cliente ON ventas(cliente_id);
CREATE INDEX IF NOT EXISTS idx_venta_detalles_venta ON venta_detalles(venta_id);
CREATE INDEX IF NOT EXISTS idx_venta_detalles_producto ON venta_detalles(producto_id);

-- Datos de ejemplo: categorías
INSERT INTO categorias (nombre) VALUES
  ('Panes'),
  ('Pasteles'),
  ('Galletas'),
  ('Postres'),
  ('Bebidas')
ON CONFLICT DO NOTHING;

-- Datos de ejemplo: productos
INSERT INTO productos (nombre, categoria_id, precio, cantidad, minimo, imagen_url)
SELECT 'Pan Francés', c.id, 15.00, 80, 20,
  'https://images.pexels.com/photos/209206/pexels-photo-209206.jpeg?auto=compress&cs=tinysrgb&w=600'
FROM categorias c WHERE c.nombre = 'Panes'
ON CONFLICT DO NOTHING;

INSERT INTO productos (nombre, categoria_id, precio, cantidad, minimo, imagen_url)
SELECT 'Pan Dulce Concha', c.id, 18.00, 45, 15,
  'https://images.pexels.com/photos/2051/pastery-desert-sweet-food.jpg?auto=compress&cs=tinysrgb&w=600'
FROM categorias c WHERE c.nombre = 'Panes'
ON CONFLICT DO NOTHING;

INSERT INTO productos (nombre, categoria_id, precio, cantidad, minimo, imagen_url)
SELECT 'Cuernito', c.id, 22.00, 30, 12,
  'https://images.pexels.com/photos/2135/food-france-morning-breakfast.jpg?auto=compress&cs=tinysrgb&w=600'
FROM categorias c WHERE c.nombre = 'Panes'
ON CONFLICT DO NOTHING;

INSERT INTO productos (nombre, categoria_id, precio, cantidad, minimo, imagen_url)
SELECT 'Pastel de Chocolate', c.id, 350.00, 8, 3,
  'https://images.pexels.com/photos/291528/pexels-photo-291528.jpeg?auto=compress&cs=tinysrgb&w=600'
FROM categorias c WHERE c.nombre = 'Pasteles'
ON CONFLICT DO NOTHING;

INSERT INTO productos (nombre, categoria_id, precio, cantidad, minimo, imagen_url)
SELECT 'Pastel de Fresa', c.id, 380.00, 5, 3,
  'https://images.pexels.com/photos/1721934/pexels-photo-1721934.jpeg?auto=compress&cs=tinysrgb&w=600'
FROM categorias c WHERE c.nombre = 'Pasteles'
ON CONFLICT DO NOTHING;

INSERT INTO productos (nombre, categoria_id, precio, cantidad, minimo, imagen_url)
SELECT 'Galletas de Mantequilla', c.id, 25.00, 4, 10,
  'https://images.pexels.com/photos/230325/pexels-photo-230325.jpeg?auto=compress&cs=tinysrgb&w=600'
FROM categorias c WHERE c.nombre = 'Galletas'
ON CONFLICT DO NOTHING;

INSERT INTO productos (nombre, categoria_id, precio, cantidad, minimo, imagen_url)
SELECT 'Galletas de Avena', c.id, 28.00, 60, 15,
  'https://images.pexels.com/photos/580366/pexels-photo-580366.jpeg?auto=compress&cs=tinysrgb&w=600'
FROM categorias c WHERE c.nombre = 'Galletas'
ON CONFLICT DO NOTHING;

INSERT INTO productos (nombre, categoria_id, precio, cantidad, minimo, imagen_url)
SELECT 'Empanada de Cajeta', c.id, 30.00, 25, 10,
  'https://images.pexels.com/photos/3779566/pexels-photo-3779566.jpeg?auto=compress&cs=tinysrgb&w=600'
FROM categorias c WHERE c.nombre = 'Postres'
ON CONFLICT DO NOTHING;

INSERT INTO productos (nombre, categoria_id, precio, cantidad, minimo, imagen_url)
SELECT 'Café de Olla', c.id, 35.00, 50, 15,
  'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=600'
FROM categorias c WHERE c.nombre = 'Bebidas'
ON CONFLICT DO NOTHING;

INSERT INTO productos (nombre, categoria_id, precio, cantidad, minimo, imagen_url)
SELECT 'Chocolate Caliente', c.id, 40.00, 35, 12,
  'https://images.pexels.com/photos/212826/pexels-photo-212826.jpeg?auto=compress&cs=tinysrgb&w=600'
FROM categorias c WHERE c.nombre = 'Bebidas'
ON CONFLICT DO NOTHING;

-- Datos de ejemplo: proveedor
INSERT INTO proveedores (nombre, telefono, productos_suministrados)
VALUES ('Harinas del Centro', '3312345678', 'Harina, levadura, azúcar, mantequilla')
ON CONFLICT DO NOTHING;
