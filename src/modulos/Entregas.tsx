import { useEffect, useState, useCallback } from 'react';
import { Bike, Phone, StickyNote, User, ChevronDown, ChevronUp, MapPin, PackageCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatoMoneda, formatoFechaHora } from '@/lib/formato';
import { Cargando, Vacio, EstadoError } from '@/components/Estados';
import { useToastContext } from '@/components/ToastProvider';
import type { Repartidor } from '@/modulos/Repartidores';

type PedidoDetalle = {
  id: string;
  nombre_producto: string;
  cantidad: number;
  subtotal: number;
};

type Pedido = {
  id: string;
  nombre_cliente: string;
  telefono: string | null;
  notas: string | null;
  total: number;
  estado: string;
  estado_entrega: string;
  repartidor_id: string | null;
  created_at: string;
  pedido_detalles?: PedidoDetalle[];
};

const ESTADOS_ENTREGA = [
  { valor: 'pendiente', etiqueta: 'Por asignar', clase: 'bg-amber-100 text-amber-700' },
  { valor: 'en_camino', etiqueta: 'En camino', clase: 'bg-blue-100 text-blue-700' },
  { valor: 'entregado', etiqueta: 'Entregado', clase: 'bg-green-100 text-green-700' },
];

export default function Entregas() {
  const { mostrar } = useToastContext();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [repartidores, setRepartidores] = useState<Repartidor[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandido, setExpandido] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    const [{ data: peds, error: errP }, { data: reps }] = await Promise.all([
      supabase.from('pedidos').select('*, pedido_detalles(*)').order('created_at', { ascending: false }),
      supabase.from('repartidores').select('*').order('nombre'),
    ]);
    if (errP) {
      setError('No se pudieron cargar los pedidos.');
      setCargando(false);
      return;
    }
    setPedidos((peds as Pedido[]) ?? []);
    setRepartidores((reps as Repartidor[]) ?? []);
    setCargando(false);
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  useEffect(() => {
    const canal = supabase
      .channel('entregas-tiempo-real')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pedidos' }, () => cargar())
      .subscribe();
    return () => {
      supabase.removeChannel(canal);
    };
  }, [cargar]);

  async function asignarRepartidor(pedidoId: string, repartidorId: string | null) {
    const { error: err } = await supabase
      .from('pedidos')
      .update({ repartidor_id: repartidorId, estado_entrega: repartidorId ? 'en_camino' : 'pendiente' })
      .eq('id', pedidoId);
    if (err) {
      mostrar('Error al asignar el repartidor', 'error');
      return;
    }
    mostrar(repartidorId ? 'Repartidor asignado, pedido en camino' : 'Repartidor quitado', 'exito');
    cargar();
  }

  async function marcarEntregado(p: Pedido) {
    const { error: err } = await supabase
      .from('pedidos')
      .update({ estado_entrega: 'entregado' })
      .eq('id', p.id);
    if (err) {
      mostrar('Error al actualizar la entrega', 'error');
      return;
    }
    mostrar('Pedido marcado como entregado', 'exito');
    cargar();
  }

  const pendientes = pedidos.filter((p) => p.estado === 'atendido' && p.estado_entrega !== 'entregado');

  if (cargando) return <Cargando mensaje="Cargando entregas..." />;
  if (error) return <EstadoError mensaje={error} onReintentar={cargar} />;

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-2xl text-cafe-800">Entregas a domicilio</h1>
        {pendientes.length > 0 && (
          <span className="badge bg-amber-100 text-amber-700">{pendientes.length} por entregar</span>
        )}
      </div>

      {pedidos.filter((p) => p.estado === 'atendido').length === 0 ? (
        <Vacio
          icono={<PackageCheck size={40} />}
          mensaje="Los pedidos atendidos aparecen aquí para su entrega"
        />
      ) : (
        <div className="space-y-3">
          {pedidos
            .filter((p) => p.estado === 'atendido')
            .map((p) => {
              const estado = ESTADOS_ENTREGA.find((e) => e.valor === p.estado_entrega) ?? ESTADOS_ENTREGA[0];
              const repartidor = repartidores.find((r) => r.id === p.repartidor_id);
              return (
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
                        <span className={`badge ${estado.clase}`}>{estado.etiqueta}</span>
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
                      <div className="flex justify-between text-xs font-medium text-cafe-700 pt-1">
                        <span>Total</span>
                        <span>{formatoMoneda(p.total)}</span>
                      </div>
                    </div>
                  )}

                  <div className="mt-3 space-y-2">
                    <div className="flex items-center gap-2">
                      <Bike size={16} className="text-cafe-400 flex-shrink-0" />
                      <select
                        value={p.repartidor_id ?? ''}
                        onChange={(e) => asignarRepartidor(p.id, e.target.value || null)}
                        className="input !py-2 text-sm flex-1"
                      >
                        <option value="">Sin repartidor asignado</option>
                        {repartidores.filter((r) => r.activo).map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.nombre}{r.vehiculo ? ` · ${r.vehiculo}` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                    {p.estado_entrega === 'en_camino' && (
                      <button onClick={() => marcarEntregado(p)} className="btn-primario w-full !py-2.5 text-sm">
                        <MapPin size={16} /> Marcar como entregado
                      </button>
                    )}
                    {repartidor?.telefono && (
                      <p className="text-[11px] text-cafe-400">
                        Contacto del repartidor: {repartidor.nombre} · {repartidor.telefono}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}
