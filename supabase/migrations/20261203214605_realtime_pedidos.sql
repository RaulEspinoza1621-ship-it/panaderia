/*
# Habilitar tiempo real para pedidos

Permite que el panel administrativo reciba los pedidos nuevos de los
clientes en tiempo real (suscripciones de Supabase Realtime).

## 1. Cambios
- Se agregan las tablas `pedidos` y `pedido_detalles` a la publicación
  `supabase_realtime`, necesaria para que los clientes de Supabase reciban
  eventos de cambios en esas tablas.

## 2. Seguridad
- Sin cambios en RLS ni permisos. Los eventos solo llegan a clientes que ya
  tienen permisos de lectura sobre las tablas.
- Idempotente: solo agrega la tabla si aún no está en la publicación.
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'pedidos'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE pedidos;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'pedido_detalles'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE pedido_detalles;
  END IF;
END $$;
