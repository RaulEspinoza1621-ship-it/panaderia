/*
# Asegurar tablas administrativas para sesión autenticada

El panel administrativo ahora requiere inicio de sesión. Las operaciones
de escritura administrativas quedan reservadas para usuarios autenticados;
los clientes anónimos solo pueden leer el catálogo y enviar pedidos.

## 1. Cambios de políticas (RLS)

Se conservan para `anon` (app de clientes):
- SELECT en productos, categorias, pedidos, pedido_detalles.
- INSERT en pedidos, pedido_detalles (enviar pedidos).

Se restringen a `authenticated` (panel admin):
- INSERT/UPDATE/DELETE en productos y categorias.
- SELECT/INSERT/UPDATE/DELETE en clientes, proveedores, ventas, venta_detalles.
- UPDATE/DELETE en pedidos (atender/eliminar pedidos).

## 2. Cambios de permisos (GRANT)

Se revocan de `anon` los permisos que ya no usa la app de clientes y se
garantizan a `authenticated` todos los necesarios para el panel.

## 3. Notas
- Idempotente: primero DROP POLICY IF EXISTS y luego CREATE.
- Sin cambios en el esquema de tablas.
*/

-- ---------------------------------------------------------------
-- productos
-- ---------------------------------------------------------------
DROP POLICY IF EXISTS "anon_insert_productos" ON productos;
DROP POLICY IF EXISTS "anon_update_productos" ON productos;
DROP POLICY IF EXISTS "anon_delete_productos" ON productos;

CREATE POLICY "auth_insert_productos" ON productos FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "auth_update_productos" ON productos FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_delete_productos" ON productos FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------
-- categorias
-- ---------------------------------------------------------------
DROP POLICY IF EXISTS "anon_insert_categorias" ON categorias;
DROP POLICY IF EXISTS "anon_update_categorias" ON categorias;
DROP POLICY IF EXISTS "anon_delete_categorias" ON categorias;

CREATE POLICY "auth_insert_categorias" ON categorias FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "auth_update_categorias" ON categorias FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_delete_categorias" ON categorias FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------
-- clientes
-- ---------------------------------------------------------------
DROP POLICY IF EXISTS "anon_select_clientes" ON clientes;
DROP POLICY IF EXISTS "anon_insert_clientes" ON clientes;
DROP POLICY IF EXISTS "anon_update_clientes" ON clientes;
DROP POLICY IF EXISTS "anon_delete_clientes" ON clientes;

CREATE POLICY "auth_select_clientes" ON clientes FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_insert_clientes" ON clientes FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "auth_update_clientes" ON clientes FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_delete_clientes" ON clientes FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------
-- proveedores
-- ---------------------------------------------------------------
DROP POLICY IF EXISTS "anon_select_proveedores" ON proveedores;
DROP POLICY IF EXISTS "anon_insert_proveedores" ON proveedores;
DROP POLICY IF EXISTS "anon_update_proveedores" ON proveedores;
DROP POLICY IF EXISTS "anon_delete_proveedores" ON proveedores;

CREATE POLICY "auth_select_proveedores" ON proveedores FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_insert_proveedores" ON proveedores FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "auth_update_proveedores" ON proveedores FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_delete_proveedores" ON proveedores FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------
-- ventas
-- ---------------------------------------------------------------
DROP POLICY IF EXISTS "anon_select_ventas" ON ventas;
DROP POLICY IF EXISTS "anon_insert_ventas" ON ventas;
DROP POLICY IF EXISTS "anon_update_ventas" ON ventas;
DROP POLICY IF EXISTS "anon_delete_ventas" ON ventas;

CREATE POLICY "auth_select_ventas" ON ventas FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_insert_ventas" ON ventas FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "auth_update_ventas" ON ventas FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_delete_ventas" ON ventas FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------
-- venta_detalles
-- ---------------------------------------------------------------
DROP POLICY IF EXISTS "anon_select_venta_detalles" ON venta_detalles;
DROP POLICY IF EXISTS "anon_insert_venta_detalles" ON venta_detalles;
DROP POLICY IF EXISTS "anon_update_venta_detalles" ON venta_detalles;
DROP POLICY IF EXISTS "anon_delete_venta_detalles" ON venta_detalles;

CREATE POLICY "auth_select_venta_detalles" ON venta_detalles FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth_insert_venta_detalles" ON venta_detalles FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "auth_update_venta_detalles" ON venta_detalles FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_delete_venta_detalles" ON venta_detalles FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------
-- pedidos: escritura solo para administradores
-- ---------------------------------------------------------------
DROP POLICY IF EXISTS "update_pedidos" ON pedidos;
DROP POLICY IF EXISTS "delete_pedidos" ON pedidos;
DROP POLICY IF EXISTS "update_pedido_detalles" ON pedido_detalles;
DROP POLICY IF EXISTS "delete_pedido_detalles" ON pedido_detalles;

CREATE POLICY "auth_update_pedidos" ON pedidos FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_delete_pedidos" ON pedidos FOR DELETE TO authenticated USING (true);
CREATE POLICY "auth_update_pedido_detalles" ON pedido_detalles FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_delete_pedido_detalles" ON pedido_detalles FOR DELETE TO authenticated USING (true);

-- ---------------------------------------------------------------
-- Permisos: anon solo lo necesario para la app de clientes
-- ---------------------------------------------------------------
REVOKE INSERT, UPDATE, DELETE ON productos FROM anon;
REVOKE INSERT, UPDATE, DELETE ON categorias FROM anon;
REVOKE ALL ON clientes FROM anon;
REVOKE ALL ON proveedores FROM anon;
REVOKE ALL ON ventas FROM anon;
REVOKE ALL ON venta_detalles FROM anon;
REVOKE UPDATE, DELETE ON pedidos FROM anon;
REVOKE UPDATE, DELETE ON pedido_detalles FROM anon;

-- Permisos completos para administradores autenticados
GRANT SELECT, INSERT, UPDATE, DELETE ON productos, categorias, clientes,
  proveedores, ventas, venta_detalles, pedidos, pedido_detalles TO authenticated;
