/*
# Tabla de repartidores

Módulo de repartidores para la aplicación de operaciones:
alta, edición, baja y asignación de pedidos a domicilio.

## 1. Tablas nuevas

### repartidores
- `id` (uuid, clave primaria)
- `nombre` (text, no nulo)
- `telefono` (text)
- `vehiculo` (text) — ej. Motocicleta, Bicicleta, Auto
- `activo` (boolean, no nulo, por defecto true) — disponible o no
- `created_at` (timestamptz)

## 2. Tablas modificadas

### pedidos
- `repartidor_id` (uuid, referencia a repartidores, eliminación en nulo)
- `estado_entrega` (text, por defecto 'pendiente') — pendiente | en_camino | entregado
- Índice en repartidor_id.

## 3. Seguridad
- RLS habilitado en repartidores.
- La app de operaciones requiere sesión de administrador: políticas y
  permisos CRUD solo para `authenticated`. `anon` no tiene acceso.
- Idempotente: DROP POLICY IF EXISTS antes de cada CREATE.
*/

CREATE TABLE IF NOT EXISTS repartidores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  telefono text,
  vehiculo text,
  activo boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Columnas nuevas en pedidos (idempotente)
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS repartidor_id uuid REFERENCES repartidores(id) ON DELETE SET NULL;
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS estado_entrega text NOT NULL DEFAULT 'pendiente';

ALTER TABLE repartidores ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON repartidores TO authenticated;
GRANT SELECT ON repartidores TO anon;

DROP POLICY IF EXISTS "auth_select_repartidores" ON repartidores;
CREATE POLICY "auth_select_repartidores" ON repartidores FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "auth_insert_repartidores" ON repartidores;
CREATE POLICY "auth_insert_repartidores" ON repartidores FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "auth_update_repartidores" ON repartidores;
CREATE POLICY "auth_update_repartidores" ON repartidores FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "auth_delete_repartidores" ON repartidores;
CREATE POLICY "auth_delete_repartidores" ON repartidores FOR DELETE TO authenticated USING (true);

-- Permisos de lectura para repartidor_id/estado_entrega ya cubiertos por
-- SELECT de pedidos existente; permitir a authenticated leer la referencia.
CREATE INDEX IF NOT EXISTS idx_pedidos_repartidor ON pedidos(repartidor_id);
