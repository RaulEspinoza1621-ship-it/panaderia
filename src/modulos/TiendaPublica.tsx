import { useEffect, useState, useCallback } from 'react';
import {
  Croissant, Search, ShoppingBag, Wheat, X, Plus, Minus,
  MapPin, Clock, Phone, ArrowRight, CheckCircle2, Receipt, Home, User,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatoMoneda, formatoFechaHora } from '@/lib/formato';
import type { ProductoConCategoria, Categoria, CarritoItem } from '@/lib/tipos';
import { Cargando, Vacio } from '@/components/Estados';

type VistaCliente = 'catalogo' | 'misPedidos';

type PedidoCliente = {
  id: string;
  nombre_cliente: string;
  telefono: string | null;
  notas: string | null;
  total: number;
  estado: string;
  created_at: string;
  pedido_detalles?: {
    id: string;
    nombre_producto: string;
    cantidad: number;
    subtotal: number;
  }[];
};

export default function TiendaPublica() {
  const [productos, setProductos] = useState<ProductoConCategoria[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoriaActiva, setCategoriaActiva] = useState<string>('todos');
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [carrito, setCarrito] = useState<CarritoItem[]>([]);
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const [vista, setVista] = useState<VistaCliente>('catalogo');
  const [pedidoHecho, setPedidoHecho] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    const { data: prods } = await supabase
      .from('productos')
      .select('*, categorias(nombre)')
      .order('nombre');
    const { data: cats } = await supabase.from('categorias').select('*').order('nombre');
    setProductos((prods as ProductoConCategoria[]) ?? []);
    setCategorias((cats as Categoria[]) ?? []);
    setCargando(false);
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const filtrados = productos.filter((p) => {
    const matchCat = categoriaActiva === 'todos' || p.categoria_id === categoriaActiva;
    const matchBusqueda = p.nombre.toLowerCase().includes(busqueda.toLowerCase());
    return matchCat && matchBusqueda;
  });

  function agregarAlCarrito(p: ProductoConCategoria) {
    setCarrito((prev) => {
      const existente = prev.find((i) => i.producto.id === p.id);
      if (existente) {
        if (existente.cantidad >= p.cantidad) return prev;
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
          if (nueva > i.producto.cantidad) return i;
          return { ...i, cantidad: nueva };
        })
        .filter((i) => i.cantidad > 0)
    );
  }

  const totalCarrito = carrito.reduce((s, i) => s + i.producto.precio * i.cantidad, 0);
  const totalArticulos = carrito.reduce((s, i) => s + i.cantidad, 0);

  if (cargando) {
    return (
      <div className="min-h-screen bg-crema-50">
        <EncabezadoPublico />
        <Cargando mensaje="Cargando catálogo..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-crema-50">
      <EncabezadoPublico />

      {vista === 'catalogo' ? (
        <>
          <CategoriasPublicas
            categorias={categorias}
            categoriaActiva={categoriaActiva}
            onCambiar={setCategoriaActiva}
          />
          <CatalogoPublico
            productos={filtrados}
            busqueda={busqueda}
            onBusqueda={setBusqueda}
            onAgregar={agregarAlCarrito}
            enCarrito={Object.fromEntries(carrito.map((i) => [i.producto.id, i.cantidad]))}
          />
          <InformacionPanaderia />
        </>
      ) : (
        <MisPedidos />
      )}

      {/* Barra flotante del carrito */}
      {vista === 'catalogo' && totalArticulos > 0 && !carritoAbierto && !pedidoHecho && (
        <button
          onClick={() => setCarritoAbierto(true)}
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-30 max-w-md w-[calc(100%-2rem)] bg-cafe-700 text-crema-50 rounded-2xl px-5 py-3.5 shadow-fuerte flex items-center justify-between active:scale-95 transition animate-slide-up"
        >
          <span className="flex items-center gap-2 font-medium text-sm">
            <ShoppingBag size={20} />
            {totalArticulos} artículo{totalArticulos !== 1 ? 's' : ''}
          </span>
          <span className="flex items-center gap-2 font-serif text-lg">
            {formatoMoneda(totalCarrito)} <ArrowRight size={18} />
          </span>
        </button>
      )}

      {/* Modal del carrito / checkout */}
      {carritoAbierto && (
        <ModalCarrito
          carrito={carrito}
          total={totalCarrito}
          onCerrar={() => setCarritoAbierto(false)}
          onCambiarCantidad={cambiarCantidad}
          onPedidoHecho={(id) => {
            setCarritoAbierto(false);
            setCarrito([]);
            setPedidoHecho(id);
          }}
        />
      )}

      {/* Confirmación de pedido */}
      {pedidoHecho && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
          <div className="absolute inset-0 bg-cafe-900/50 backdrop-blur-sm" />
          <div className="relative bg-crema-50 rounded-3xl p-6 max-w-sm w-full text-center shadow-fuerte animate-scale-in">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={36} className="text-green-600" />
            </div>
            <h3 className="font-serif text-2xl text-cafe-800 mb-2">¡Pedido recibido!</h3>
            <p className="text-sm text-cafe-500 mb-1">
              Tu pedido fue enviado a la panadería.
            </p>
            <p className="text-xs text-cafe-400 mb-5">
              Con número: <span className="font-medium text-cafe-600">#{pedidoHecho.slice(0, 8).toUpperCase()}</span>
            </p>
            <button onClick={() => setPedidoHecho(null)} className="btn-primario w-full">
              Volver al catálogo
            </button>
          </div>
        </div>
      )}

      {/* Navegación inferior de la app de clientes */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-beige-100">
        <div className="max-w-md mx-auto px-4 py-1.5 grid grid-cols-2 gap-2">
          <button
            onClick={() => setVista('catalogo')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition active:scale-95 ${
              vista === 'catalogo' ? 'bg-beige-100 text-cafe-700' : 'text-cafe-300'
            }`}
          >
            <Home size={18} /> Inicio
          </button>
          <button
            onClick={() => setVista('misPedidos')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition active:scale-95 ${
              vista === 'misPedidos' ? 'bg-beige-100 text-cafe-700' : 'text-cafe-300'
            }`}
          >
            <Receipt size={18} /> Mis pedidos
          </button>
        </div>
      </nav>
    </div>
  );
}

function EncabezadoPublico() {
  return (
    <header className="bg-gradient-to-br from-cafe-700 to-cafe-800 text-crema-50 sticky top-0 z-30 shadow-media">
      <div className="max-w-md mx-auto px-4 pt-4 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-crema-50 flex items-center justify-center shadow-md">
            <Croissant size={22} className="text-cafe-700" />
          </div>
          <div>
            <h1 className="font-serif text-xl leading-tight">Panadería</h1>
            <p className="text-crema-100/70 text-[11px]">Catálogo y pedidos en línea</p>
          </div>
        </div>
      </div>
    </header>
  );
}

function CategoriasPublicas({
  categorias,
  categoriaActiva,
  onCambiar,
}: {
  categorias: Categoria[];
  categoriaActiva: string;
  onCambiar: (id: string) => void;
}) {
  return (
    <div className="sticky top-[62px] z-20 bg-crema-50/95 backdrop-blur border-b border-beige-100">
      <div className="max-w-md mx-auto px-4 py-2.5 flex gap-2 overflow-x-auto">
        <button
          onClick={() => onCambiar('todos')}
          className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition active:scale-95 ${
            categoriaActiva === 'todos' ? 'bg-cafe-600 text-white' : 'bg-beige-100 text-cafe-600'
          }`}
        >
          Todos
        </button>
        {categorias.map((c) => (
          <button
            key={c.id}
            onClick={() => onCambiar(c.id)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition active:scale-95 ${
              categoriaActiva === c.id ? 'bg-cafe-600 text-white' : 'bg-beige-100 text-cafe-600'
            }`}
          >
            {c.nombre}
          </button>
        ))}
      </div>
    </div>
  );
}

function CatalogoPublico({
  productos,
  busqueda,
  onBusqueda,
  onAgregar,
  enCarrito,
}: {
  productos: ProductoConCategoria[];
  busqueda: string;
  onBusqueda: (v: string) => void;
  onAgregar: (p: ProductoConCategoria) => void;
  enCarrito: Record<string, number>;
}) {
  return (
    <div className="max-w-md mx-auto px-4 py-5 pb-40">
      <div className="relative mb-4">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-cafe-300" />
        <input
          value={busqueda}
          onChange={(e) => onBusqueda(e.target.value)}
          placeholder="Buscar producto..."
          className="w-full bg-white border border-beige-200 rounded-xl pl-10 pr-4 py-2.5 text-cafe-800 placeholder-cafe-400 text-sm focus:outline-none focus:ring-2 focus:ring-cafe-400 transition"
        />
      </div>

      {productos.length === 0 ? (
        <Vacio icono={<Croissant size={40} />} mensaje="No hay productos disponibles" />
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {productos.map((p) => {
            const enCesta = enCarrito[p.id] ?? 0;
            const agotado = p.cantidad <= 0;
            return (
              <div key={p.id} className={`tarjeta overflow-hidden flex flex-col ${agotado ? 'opacity-60' : ''}`}>
                <div className="aspect-square bg-beige-100 overflow-hidden relative">
                  {p.imagen_url ? (
                    <img src={p.imagen_url} alt={p.nombre} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Croissant size={32} className="text-cafe-300" />
                    </div>
                  )}
                  {p.categorias && (
                    <span className="absolute top-2 left-2 badge bg-white/90 text-cafe-600 text-[10px] backdrop-blur">
                      {p.categorias.nombre}
                    </span>
                  )}
                  {agotado && (
                    <span className="absolute inset-0 flex items-center justify-center bg-cafe-900/40">
                      <span className="badge bg-cafe-800 text-crema-50">Agotado</span>
                    </span>
                  )}
                </div>
                <div className="p-3 flex flex-col flex-1">
                  <h3 className="font-medium text-cafe-800 text-sm leading-tight line-clamp-2">{p.nombre}</h3>
                  <div className="flex items-center justify-between mt-auto pt-2">
                    <span className="font-serif text-lg text-cafe-700">{formatoMoneda(p.precio)}</span>
                    {!agotado && (
                      <button
                        onClick={() => onAgregar(p)}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center active:scale-90 transition ${
                          enCesta > 0
                            ? 'bg-green-600 text-white'
                            : 'bg-cafe-600 text-white hover:bg-cafe-700'
                        }`}
                      >
                        {enCesta > 0 ? <span className="text-xs font-bold">{enCesta}</span> : <Plus size={16} />}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function InformacionPanaderia() {
  return (
    <div className="max-w-md mx-auto px-4 pb-28 space-y-3">
      <div className="tarjeta p-4">
        <div className="flex items-center gap-2 mb-2">
          <Clock size={18} className="text-cafe-600" />
          <h3 className="font-serif text-base text-cafe-800">Horario</h3>
        </div>
        <p className="text-sm text-cafe-500">Lunes a Domingo · 6:00 AM - 9:00 PM</p>
      </div>
      <div className="tarjeta p-4">
        <div className="flex items-center gap-2 mb-2">
          <MapPin size={18} className="text-cafe-600" />
          <h3 className="font-serif text-base text-cafe-800">Ubicación</h3>
        </div>
        <p className="text-sm text-cafe-500">Jalisco, México</p>
      </div>
      <div className="tarjeta p-4">
        <div className="flex items-center gap-2 mb-2">
          <Phone size={18} className="text-cafe-600" />
          <h3 className="font-serif text-base text-cafe-800">Contacto</h3>
        </div>
        <p className="text-sm text-cafe-500">33 1234 5678</p>
      </div>
      <div className="text-center pt-2 pb-2">
        <p className="text-[11px] text-cafe-300 flex items-center justify-center gap-1">
          <Wheat size={14} /> Hecho con amor en Panadería
        </p>
      </div>
    </div>
  );
}

function ModalCarrito({
  carrito,
  total,
  onCerrar,
  onCambiarCantidad,
  onPedidoHecho,
}: {
  carrito: CarritoItem[];
  total: number;
  onCerrar: () => void;
  onCambiarCantidad: (id: string, delta: number) => void;
  onPedidoHecho: (id: string) => void;
}) {
  const [paso, setPaso] = useState<'carrito' | 'datos'>('carrito');
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [notas, setNotas] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function enviarPedido() {
    if (!nombre.trim()) {
      setError('Ingresa tu nombre');
      return;
    }
    setError(null);
    setEnviando(true);
    const { data: pedido, error: errPedido } = await supabase
      .from('pedidos')
      .insert({
        nombre_cliente: nombre.trim(),
        telefono: telefono.trim() || null,
        notas: notas.trim() || null,
        total,
        estado: 'pendiente',
      })
      .select()
      .single();

    if (errPedido || !pedido) {
      setError('No se pudo enviar el pedido. Intenta de nuevo.');
      setEnviando(false);
      return;
    }

    const detalles = carrito.map((i) => ({
      pedido_id: pedido.id,
      producto_id: i.producto.id,
      nombre_producto: i.producto.nombre,
      cantidad: i.cantidad,
      precio_unitario: i.producto.precio,
      subtotal: i.producto.precio * i.cantidad,
    }));
    const { error: errDet } = await supabase.from('pedido_detalles').insert(detalles);
    setEnviando(false);
    if (errDet) {
      setError('No se pudo guardar el detalle del pedido.');
      return;
    }
    onPedidoHecho(pedido.id);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-cafe-900/40 backdrop-blur-sm animate-fade-in" onClick={onCerrar} />
      <div className="relative w-full max-w-md bg-crema-50 rounded-t-3xl sm:rounded-3xl shadow-fuerte max-h-[88vh] overflow-y-auto animate-slide-up">
        <div className="sticky top-0 bg-crema-50/95 backdrop-blur px-5 py-4 border-b border-beige-100 flex items-center justify-between z-10">
          <h3 className="font-serif text-xl text-cafe-800 flex items-center gap-2">
            <ShoppingBag size={20} />
            {paso === 'carrito' ? 'Tu pedido' : 'Tus datos'}
          </h3>
          <button
            onClick={onCerrar}
            className="w-9 h-9 rounded-full bg-beige-100 text-cafe-600 flex items-center justify-center hover:bg-beige-200 transition active:scale-90"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-5 py-4">
          {carrito.length === 0 ? (
            <Vacio icono={<ShoppingBag size={36} />} mensaje="Tu carrito está vacío" />
          ) : paso === 'carrito' ? (
            <>
              <div className="space-y-3 mb-4">
                {carrito.map((i) => (
                  <div key={i.producto.id} className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-beige-100 overflow-hidden flex-shrink-0">
                      {i.producto.imagen_url && (
                        <img src={i.producto.imagen_url} alt={i.producto.nombre} className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-cafe-700 truncate">{i.producto.nombre}</p>
                      <p className="text-xs text-cafe-400">{formatoMoneda(i.producto.precio)} c/u</p>
                    </div>
                    <div className="flex items-center gap-1.5 bg-beige-100 rounded-lg px-1">
                      <button onClick={() => onCambiarCantidad(i.producto.id, -1)} className="w-7 h-7 flex items-center justify-center active:scale-90 text-cafe-700">
                        <Minus size={14} />
                      </button>
                      <span className="w-6 text-center text-sm font-medium text-cafe-800">{i.cantidad}</span>
                      <button onClick={() => onCambiarCantidad(i.producto.id, 1)} className="w-7 h-7 flex items-center justify-center active:scale-90 text-cafe-700">
                        <Plus size={14} />
                      </button>
                    </div>
                    <span className="w-20 text-right text-sm font-medium text-cafe-700">
                      {formatoMoneda(i.producto.precio * i.cantidad)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-beige-200 pt-3 mb-4 flex justify-between items-center">
                <span className="text-cafe-600 font-medium">Total</span>
                <span className="font-serif text-2xl text-cafe-800">{formatoMoneda(total)}</span>
              </div>
              <button onClick={() => setPaso('datos')} className="btn-primario w-full">
                Continuar <ArrowRight size={18} />
              </button>
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                enviarPedido();
              }}
              className="space-y-4"
            >
              <div>
                <label className="label">Tu nombre</label>
                <input value={nombre} onChange={(e) => setNombre(e.target.value)} className="input" placeholder="Nombre y apellido" />
              </div>
              <div>
                <label className="label">Teléfono</label>
                <input value={telefono} onChange={(e) => setTelefono(e.target.value)} className="input" placeholder="Para confirmar tu pedido" />
              </div>
              <div>
                <label className="label">Notas (opcional)</label>
                <textarea
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                  className="input min-h-[80px] resize-none"
                  placeholder="Ej. Para un cumpleaños, entregar a las 3pm..."
                />
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <div className="border-t border-beige-200 pt-3 flex justify-between items-center">
                <span className="text-cafe-600 font-medium">Total a pagar</span>
                <span className="font-serif text-2xl text-cafe-800">{formatoMoneda(total)}</span>
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setPaso('carrito')} className="btn-secundario flex-1">
                  Atrás
                </button>
                <button type="submit" disabled={enviando} className="btn-primario flex-1">
                  {enviando ? 'Enviando...' : 'Enviar pedido'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function MisPedidos() {
  const [telefono, setTelefono] = useState('');
  const [buscado, setBuscado] = useState('');
  const [pedidos, setPedidos] = useState<PedidoCliente[]>([]);
  const [cargando, setCargando] = useState(false);
  const [yaBusco, setYaBusco] = useState(false);

  async function buscar(e: React.FormEvent) {
    e.preventDefault();
    if (!telefono.trim()) return;
    setCargando(true);
    setBuscado(telefono.trim());
    const { data } = await supabase
      .from('pedidos')
      .select('*, pedido_detalles(*)')
      .eq('telefono', telefono.trim())
      .order('created_at', { ascending: false });
    setPedidos((data as PedidoCliente[]) ?? []);
    setYaBusco(true);
    setCargando(false);
  }

  return (
    <div className="max-w-md mx-auto px-4 py-5 pb-28 animate-fade-in">
      <h2 className="font-serif text-2xl text-cafe-800 mb-1">Mis pedidos</h2>
      <p className="text-sm text-cafe-400 mb-4">Consulta tus pedidos con tu número de teléfono.</p>

      <form onSubmit={buscar} className="flex gap-2 mb-5">
        <input
          value={telefono}
          onChange={(e) => setTelefono(e.target.value)}
          placeholder="Tu número de teléfono"
          className="input flex-1"
        />
        <button type="submit" className="btn-primario !px-4">
          <Search size={18} />
        </button>
      </form>

      {cargando ? (
        <Cargando mensaje="Buscando pedidos..." />
      ) : yaBusco && pedidos.length === 0 ? (
        <Vacio icono={<Receipt size={36} />} mensaje="No encontramos pedidos con ese teléfono" />
      ) : (
        <div className="space-y-3">
          {pedidos.map((p) => (
            <div key={p.id} className="tarjeta p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-xs text-cafe-400">#{p.id.slice(0, 8).toUpperCase()}</p>
                  <p className="text-xs text-cafe-400">{formatoFechaHora(p.created_at)}</p>
                </div>
                <span
                  className={`badge ${
                    p.estado === 'pendiente' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
                  }`}
                >
                  {p.estado === 'pendiente' ? 'En preparación' : 'Listo / Entregado'}
                </span>
              </div>
              <div className="border-t border-beige-100 pt-2 space-y-1 mb-2">
                {p.pedido_detalles?.map((d) => (
                  <div key={d.id} className="flex justify-between text-xs text-cafe-500">
                    <span>{d.cantidad}x {d.nombre_producto}</span>
                    <span>{formatoMoneda(d.subtotal)}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center border-t border-beige-100 pt-2">
                <span className="text-sm text-cafe-600 font-medium">Total</span>
                <span className="font-serif text-lg text-cafe-800">{formatoMoneda(p.total)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 tarjeta p-4 bg-beige-100 border-beige-200">
        <div className="flex items-center gap-2 mb-1">
          <User size={16} className="text-cafe-600" />
          <p className="text-sm font-medium text-cafe-700">Consejo</p>
        </div>
        <p className="text-xs text-cafe-500">
          Cuando hagas un pedido, escribe tu teléfono para poder consultarlo aquí después.
        </p>
      </div>
    </div>
  );
}
