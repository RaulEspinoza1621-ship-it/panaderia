import { useEffect, useState, useCallback } from 'react';
import { ClipboardList, Phone, StickyNote, CheckCircle2, Trash2, User, ChevronDown, ChevronUp } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatoMoneda, formatoFechaHora } from '@/lib/formato';
import { Cargando, Vacio, EstadoError } from '@/components/Estados';
import { useToastContext } from '@/components/ToastProvider';

type PedidoDetalle = {
  id: string;
  producto_id: string | null;
  nombre_producto: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
};

type Pedido = {
  id: string;
  nombre_cliente: string;
  telefono: string | null;
  notas: string | null;
  total: number;
  estado: string;
  created_at: string;
  pedido_detalles?: PedidoDetalle[];
};

export default function Pedidos() {
  const { mostrar } = useToastContext();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<'pendiente' | 'atendido'>('pendiente');
  const [expandido, setExpandido] = useState<string | null>(null);
  const [procesando, setProcesando] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    const { data, error: err } = await supabase
      .from('pedidos')
      .select('*, pedido_detalles(*)')
      .order('created_at', { ascending: false });
    if (err) {
      setError('No se pudieron cargar los pedidos.');
      setCargando(false);
      return;
    }
    setPedidos((data as Pedido[]) ?? []);
    setCargando(false);
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  // Tiempo real: recargar cuando llega o cambia un pedido
  useEffect(() => {
    const canal = supabase
      .channel('pedidos-tiempo-real')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'pedidos' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            mostrar('Nuevo pedido recibido', 'exito');
          }
          cargar();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'pedido_detalles' },
        () => cargar()
      )
      .subscribe();
    return () => {
      supabase.removeChannel(canal);
    };
  }, [cargar, mostrar]);

  async function atender(p: Pedido) {
    if (!confirm(`¿Marcar como atendido el pedido de "${p.nombre_cliente}"? Se registrará como venta y se descontará del inventario.`)) return;
    setProcesando(p.id);

    // Registrar la venta
    const { data: venta, error: errVenta } = await supabase
      .from('ventas')
      .insert({ total: p.total })
      .select()
      .single();

    if (errVenta || !venta) {
      mostrar('Error al registrar la venta', 'error');
      setProcesando(null);
      return;
    }

    // Guardar detalles de la venta
    const detalles = (p.pedido_detalles ?? []).map((d) => ({
      venta_id: venta.id,
      producto_id: d.producto_id,
      cantidad: d.cantidad,
      precio_unitario: d.precio_unitario,
      subtotal: d.subtotal,
    }));
    if (detalles.length > 0) {
      const { error: errDet } = await supabase.from('venta_detalles').insert(detalles);
      if (errDet) {
        mostrar('Error al guardar el detalle de la venta', 'error');
        setProcesando(null);
        return;
      }
    }

    // Descontar inventario de los productos aún existentes
    for (const d of p.pedido_detalles ?? []) {
      if (!d.producto_id) continue;
      const { data: prod } = await supabase
        .from('productos')
        .select('cantidad')
        .eq('id', d.producto_id)
        .maybeSingle();
      if (prod) {
        await supabase
          .from('productos')
          .update({ cantidad: Math.max(0, prod.cantidad - d.cantidad) })
          .eq('id', d.producto_id);
      }
    }

    // Marcar pedido como atendido
    const { error: errEstado } = await supabase
      .from('pedidos')
      .update({ estado: 'atendido' })
      .eq('id', p.id);

    setProcesando(null);
    if (errEstado) {
      mostrar('Error al actualizar el estado del pedido', 'error');
      return;
    }
    mostrar('Pedido atendido y venta registrada', 'exito');
    cargar();
  }

  async function eliminar(p: Pedido) {
    if (!confirm(`¿Eliminar el pedido de "${p.nombre_cliente}"? Esta acción no se puede deshacer.`)) return;
    const { error: err } = await supabase.from('pedidos').delete().eq('id', p.id);
    if (err) {
      mostrar('Error al eliminar el pedido', 'error');
      return;
    }
    mostrar('Pedido eliminado', 'exito');
    cargar();
  }

  const visibles = pedidos.filter((p) => p.estado === filtro);
  const pendientes = pedidos.filter((p) => p.estado === 'pendiente').length;

  if (cargando) return <Cargando mensaje="Cargando pedidos..." />;
  if (error) return <EstadoError mensaje={error} onReintentar={cargar} />;

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-2xl text-cafe-800">Pedidos</h1>
        {pendientes > 0 && filtro === 'pendiente' && (
          <span className="badge bg-amber-100 text-amber-700">{pendientes} pendiente{pendientes !== 1 ? 's' : ''}</span>
        )}
      </div>

      <div className="flex gap-2 bg-beige-100 p-1 rounded-xl">
        <button
          onClick={() => setFiltro('pendiente')}
          className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${filtro === 'pendiente' ? 'bg-white text-cafe-700 shadow-sm' : 'text-cafe-500'}`}
        >
          Pendientes
        </button>
        <button
          onClick={() => setFiltro('atendido')}
          className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${filtro === 'atendido' ? 'bg-white text-cafe-700 shadow-sm' : 'text-cafe-500'}`}
        >
          Atendidos
        </button>
      </div>

      {visibles.length === 0 ? (
        <Vacio
          icono={<ClipboardList size={40} />}
          mensaje={filtro === 'pendiente' ? 'No hay pedidos pendientes' : 'No hay pedidos atendidos'}
        />
      ) : (
        <div className="space-y-3">
          {visibles.map((p) => (
            <div key={p.id} className="tarjeta p-4">
              <button
                onClick={() => setExpandido(expandido === p.id ? null : p.id)}
                className="w-full text-left"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-cafe-800 flex items-center gap-1.5">
                      <User size={15} className="text-cafe-400 flex-shrink-0" />
                      <span className="truncate">{p.nombre_cliente}</span>
                    </p>
                    <p className="text-xs text-cafe-400 mt-0.5">
                      #{p.id.slice(0, 8).toUpperCase()} · {formatoFechaHora(p.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="font-serif text-lg text-cafe-800">{formatoMoneda(p.total)}</span>
                    {expandido === p.id ? <ChevronUp size={18} className="text-cafe-400" /> : <ChevronDown size={18} className="text-cafe-400" />}
                  </div>
                </div>
              </button>

              {p.telefono && (
                <p className="text-xs text-cafe-500 flex items-center gap-1.5 mt-2">
                  <Phone size={12} /> {p.telefono}
                </p>
              )}
              {p.notas && (
                <p className="text-xs text-cafe-500 flex items-start gap-1.5 mt-1.5 bg-beige-50 rounded-lg px-2.5 py-2">
                  <StickyNote size={12} className="mt-0.5 flex-shrink-0" /> {p.notas}
                </p>
              )}

              {expandido === p.id && (
                <div className="border-t border-beige-100 pt-2 mt-3 space-y-1">
                  {p.pedido_detalles?.map((d) => (
                    <div key={d.id} className="flex justify-between text-xs text-cafe-500">
                      <span>{d.cantidad}x {d.nombre_producto}</span>
                      <span>{formatoMoneda(d.subtotal)}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2 mt-3">
                {p.estado === 'pendiente' ? (
                  <button
                    onClick={() => atender(p)}
                    disabled={procesando === p.id}
                    className="btn-primario flex-1 !py-2.5 text-sm"
                  >
                    <CheckCircle2 size={16} />
                    {procesando === p.id ? 'Atendiendo...' : 'Marcar como atendido'}
                  </button>
                ) : (
                  <span className="badge bg-green-100 text-green-700 flex-1 justify-center py-2.5">
                    <CheckCircle2 size={14} /> Venta registrada
                  </span>
                )}
                <button
                  onClick={() => eliminar(p)}
                  className="btn-fantasma text-red-500 hover:bg-red-50 !px-3"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
