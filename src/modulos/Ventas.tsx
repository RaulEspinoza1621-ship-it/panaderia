import { useEffect, useState, useCallback } from 'react';
import { Plus, Minus, Trash2, ShoppingCart, Search, Receipt, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatoMoneda, formatoFechaHora } from '@/lib/formato';
import type { Producto, Cliente, Venta, VentaDetalle, CarritoItem } from '@/lib/tipos';
import { Cargando, Vacio } from '@/components/Estados';
import { useToastContext } from '@/components/ToastProvider';

export default function Ventas() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [carrito, setCarrito] = useState<CarritoItem[]>([]);
  const [clienteSeleccionado, setClienteSeleccionado] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [vista, setVista] = useState<'nueva' | 'historial'>('nueva');
  const [ventas, setVentas] = useState<(Venta & { venta_detalles?: VentaDetalle[] })[]>([]);
  const [registrando, setRegistrando] = useState(false);
  const { mostrar } = useToastContext();

  const cargar = useCallback(async () => {
    setCargando(true);
    const { data: prods } = await supabase.from('productos').select('*').order('nombre');
    const { data: cls } = await supabase.from('clientes').select('*').order('nombre');
    setProductos((prods as Producto[]) ?? []);
    setClientes((cls as Cliente[]) ?? []);
    setCargando(false);
  }, []);

  const cargarHistorial = useCallback(async () => {
    const { data } = await supabase
      .from('ventas')
      .select('*, venta_detalles(*, productos(nombre)), clientes(nombre)')
      .order('created_at', { ascending: false })
      .limit(50);
    setVentas((data as (Venta & { venta_detalles?: VentaDetalle[] })[]) ?? []);
  }, []);

  useEffect(() => {
    cargar();
    cargarHistorial();
  }, [cargar, cargarHistorial]);

  const productosFiltrados = productos.filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase()) && p.cantidad > 0
  );

  function agregarAlCarrito(p: Producto) {
    setCarrito((prev) => {
      const existente = prev.find((i) => i.producto.id === p.id);
      if (existente) {
        if (existente.cantidad >= p.cantidad) {
          mostrar('No hay más existencias disponibles', 'error');
          return prev;
        }
        return prev.map((i) =>
          i.producto.id === p.id ? { ...i, cantidad: i.cantidad + 1 } : i
        );
      }
      return [...prev, { producto: p, cantidad: 1 }];
    });
  }

  function cambiarCantidad(productoId: string, delta: number) {
    setCarrito((prev) =>
      prev
        .map((i) => {
          if (i.producto.id !== productoId) return i;
          const nueva = i.cantidad + delta;
          if (nueva > i.producto.cantidad) {
            mostrar('No hay más existencias', 'error');
            return i;
          }
          return { ...i, cantidad: nueva };
        })
        .filter((i) => i.cantidad > 0)
    );
  }

  function quitarDelCarrito(productoId: string) {
    setCarrito((prev) => prev.filter((i) => i.producto.id !== productoId));
  }

  const subtotal = carrito.reduce((s, i) => s + i.producto.precio * i.cantidad, 0);

  async function registrarVenta() {
    if (carrito.length === 0) {
      mostrar('Agrega productos al carrito', 'error');
      return;
    }
    setRegistrando(true);
    const total = subtotal;
    const { data: venta, error: errVenta } = await supabase
      .from('ventas')
      .insert({ cliente_id: clienteSeleccionado || null, total })
      .select()
      .single();
    if (errVenta || !venta) {
      mostrar('Error al registrar la venta', 'error');
      setRegistrando(false);
      return;
    }
    const detalles = carrito.map((i) => ({
      venta_id: venta.id,
      producto_id: i.producto.id,
      cantidad: i.cantidad,
      precio_unitario: i.producto.precio,
      subtotal: i.producto.precio * i.cantidad,
    }));
    const { error: errDet } = await supabase.from('venta_detalles').insert(detalles);
    if (errDet) {
      mostrar('Error al guardar los detalles', 'error');
      setRegistrando(false);
      return;
    }
    // Descontar inventario
    await Promise.all(
      carrito.map((i) =>
        supabase
          .from('productos')
          .update({ cantidad: i.producto.cantidad - i.cantidad })
          .eq('id', i.producto.id)
      )
    );
    mostrar('Venta registrada con éxito', 'exito');
    setCarrito([]);
    setClienteSeleccionado('');
    setRegistrando(false);
    cargar();
    cargarHistorial();
    setVista('historial');
  }

  if (cargando) return <Cargando mensaje="Cargando..." />;

  return (
    <div className="space-y-4 animate-fade-in">
      <h1 className="font-serif text-2xl text-cafe-800">Ventas</h1>

      <div className="flex gap-2 bg-beige-100 p-1 rounded-xl">
        <button
          onClick={() => setVista('nueva')}
          className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${vista === 'nueva' ? 'bg-white text-cafe-700 shadow-sm' : 'text-cafe-500'}`}
        >
          Nueva venta
        </button>
        <button
          onClick={() => setVista('historial')}
          className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${vista === 'historial' ? 'bg-white text-cafe-700 shadow-sm' : 'text-cafe-500'}`}
        >
          Historial
        </button>
      </div>

      {vista === 'nueva' ? (
        <>
          {/* Carrito actual */}
          {carrito.length > 0 && (
            <div className="tarjeta p-4 bg-cafe-700 text-crema-50">
              <div className="flex items-center justify-between mb-3">
                <span className="font-medium flex items-center gap-2">
                  <ShoppingCart size={18} /> Carrito ({carrito.length})
                </span>
                <button onClick={() => setCarrito([])} className="text-crema-100/70 text-xs flex items-center gap-1">
                  <X size={14} /> Vaciar
                </button>
              </div>
              <div className="space-y-2 mb-3 max-h-48 overflow-y-auto">
                {carrito.map((i) => (
                  <div key={i.producto.id} className="flex items-center gap-2 text-sm">
                    <span className="flex-1 truncate">{i.producto.nombre}</span>
                    <div className="flex items-center gap-1.5 bg-cafe-600 rounded-lg px-1">
                      <button onClick={() => cambiarCantidad(i.producto.id, -1)} className="w-6 h-6 flex items-center justify-center rounded active:scale-90">
                        <Minus size={14} />
                      </button>
                      <span className="w-6 text-center text-xs font-medium">{i.cantidad}</span>
                      <button onClick={() => cambiarCantidad(i.producto.id, 1)} className="w-6 h-6 flex items-center justify-center rounded active:scale-90">
                        <Plus size={14} />
                      </button>
                    </div>
                    <span className="w-20 text-right text-xs font-medium">{formatoMoneda(i.producto.precio * i.cantidad)}</span>
                    <button onClick={() => quitarDelCarrito(i.producto.id)} className="text-crema-100/60">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
              <div className="border-t border-cafe-600 pt-3 flex items-center justify-between">
                <span className="text-sm text-crema-100/80">Total</span>
                <span className="font-serif text-2xl">{formatoMoneda(subtotal)}</span>
              </div>
            </div>
          )}

          {/* Selección de cliente */}
          <div>
            <label className="label">Cliente (opcional)</label>
            <select value={clienteSeleccionado} onChange={(e) => setClienteSeleccionado(e.target.value)} className="input">
              <option value="">Venta general</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </div>

          {/* Búsqueda de productos */}
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-cafe-300" />
            <input
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar producto para agregar..."
              className="input pl-10"
            />
          </div>

          {/* Lista de productos disponibles */}
          <div className="space-y-2">
            {productosFiltrados.length === 0 ? (
              <Vacio icono={<ShoppingCart size={40} />} mensaje="No hay productos disponibles" />
            ) : (
              productosFiltrados.map((p) => (
                <button
                  key={p.id}
                  onClick={() => agregarAlCarrito(p)}
                  className="tarjeta w-full p-3 flex items-center gap-3 text-left active:scale-[0.98] transition"
                >
                  <div className="w-12 h-12 rounded-lg bg-beige-100 overflow-hidden flex-shrink-0">
                    {p.imagen_url ? (
                      <img src={p.imagen_url} alt={p.nombre} className="w-full h-full object-cover" />
                    ) : null}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-cafe-800 truncate">{p.nombre}</p>
                    <p className="text-xs text-cafe-400">{p.cantidad} disponibles</p>
                  </div>
                  <div className="text-right">
                    <p className="font-serif text-cafe-700">{formatoMoneda(p.precio)}</p>
                    <span className="text-xs text-cafe-400 flex items-center gap-0.5 justify-end">
                      <Plus size={12} /> Agregar
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Botón registrar */}
          {carrito.length > 0 && (
            <button
              onClick={registrarVenta}
              disabled={registrando}
              className="btn-primario w-full sticky bottom-20 z-10 shadow-fuerte"
            >
              <Receipt size={18} />
              {registrando ? 'Registrando...' : `Registrar venta · ${formatoMoneda(subtotal)}`}
            </button>
          )}
        </>
      ) : (
        /* Historial */
        <div className="space-y-3">
          {ventas.length === 0 ? (
            <Vacio icono={<Receipt size={40} />} mensaje="No hay ventas registradas" />
          ) : (
            ventas.map((v) => (
              <div key={v.id} className="tarjeta p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-xs text-cafe-400">{formatoFechaHora(v.created_at)}</p>
                    <p className="text-sm text-cafe-600">
                      {v.clientes?.nombre ?? 'Venta general'}
                    </p>
                  </div>
                  <span className="font-serif text-xl text-cafe-800">{formatoMoneda(v.total)}</span>
                </div>
                {v.venta_detalles && v.venta_detalles.length > 0 && (
                  <div className="border-t border-beige-100 pt-2 space-y-1">
                    {v.venta_detalles.map((d: VentaDetalle) => (
                      <div key={d.id} className="flex justify-between text-xs text-cafe-500">
                        <span>{d.cantidad}x {d.productos?.nombre ?? 'Producto'}</span>
                        <span>{formatoMoneda(d.subtotal)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
