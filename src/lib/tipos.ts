export type Categoria = {
  id: string;
  nombre: string;
  created_at: string;
};

export type Producto = {
  id: string;
  nombre: string;
  categoria_id: string | null;
  precio: number;
  cantidad: number;
  minimo: number;
  imagen_url: string | null;
  created_at: string;
};

export type ProductoConCategoria = Producto & {
  categorias?: { nombre: string } | null;
};

export type Cliente = {
  id: string;
  nombre: string;
  telefono: string | null;
  email: string | null;
  direccion: string | null;
  created_at: string;
};

export type Proveedor = {
  id: string;
  nombre: string;
  telefono: string | null;
  productos_suministrados: string | null;
  created_at: string;
};

export type Venta = {
  id: string;
  cliente_id: string | null;
  total: number;
  created_at: string;
  clientes?: { nombre: string } | null;
};

export type VentaDetalle = {
  id: string;
  venta_id: string;
  producto_id: string | null;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  productos?: { nombre: string } | null;
};

export type CarritoItem = {
  producto: Producto;
  cantidad: number;
};
