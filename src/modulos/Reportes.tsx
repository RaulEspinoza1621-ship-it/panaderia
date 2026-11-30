import { useEffect, useState } from 'react';
import { TrendingUp, BarChart3, Trophy, Receipt, Calendar } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatoMoneda, formatoFecha, esMismoDia } from '@/lib/formato';
import type { Venta, VentaDetalle } from '@/lib/tipos';
import { Cargando } from '@/components/Estados';

export default function Reportes() {
  const [cargando, setCargando] = useState(true);
  const [ventas, setVentas] = useState<(Venta & { venta_detalles?: VentaDetalle[] })[]>([]);
  const [detalles, setDetalles] = useState<VentaDetalle[]>([]);

  useEffect(() => {
    (async () => {
      setCargando(true);
      const { data } = await supabase
        .from('ventas')
        .select('*, venta_detalles(*, productos(nombre))')
        .order('created_at', { ascending: false });
      const ventasData = (data as (Venta & { venta_detalles?: VentaDetalle[] })[]) ?? [];
      setVentas(ventasData);
      const todosDetalles: VentaDetalle[] = [];
      ventasData.forEach((v) => {
        v.venta_detalles?.forEach((d) => todosDetalles.push(d));
      });
      setDetalles(todosDetalles);
      setCargando(false);
    })();
  }, []);

  if (cargando) return <Cargando mensaje="Generando reportes..." />;

  const ventasHoy = ventas.filter((v) => esMismoDia(v.created_at));
  const ingresoHoy = ventasHoy.reduce((s, v) => s + Number(v.total), 0);
  const ingresoTotal = ventas.reduce((s, v) => s + Number(v.total), 0);

  // Productos más vendidos
  const conteo: Record<string, { nombre: string; cantidad: number; ingresos: number }> = {};
  detalles.forEach((d) => {
    const nombre = d.productos?.nombre ?? 'Producto eliminado';
    if (!conteo[d.producto_id ?? nombre]) {
      conteo[d.producto_id ?? nombre] = { nombre, cantidad: 0, ingresos: 0 };
    }
    conteo[d.producto_id ?? nombre].cantidad += d.cantidad;
    conteo[d.producto_id ?? nombre].ingresos += Number(d.subtotal);
  });
  const masVendidos = Object.values(conteo).sort((a, b) => b.cantidad - a.cantidad).slice(0, 5);
  const maxCantidad = masVendidos[0]?.cantidad || 1;

  // Ventas por día (últimos 7 días)
  const ultimos7: { fecha: string; total: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const total = ventas
      .filter((v) => esMismoDia(v.created_at) === false && esMismoDiaDate(v.created_at, d))
      .reduce((s, v) => s + Number(v.total), 0);
    const ventasEseDia = ventas.filter((v) => esMismoDiaDate(v.created_at, d));
    ultimos7.push({
      fecha: d.toLocaleDateString('es-MX', { weekday: 'short' }),
      total: ventasEseDia.reduce((s, v) => s + Number(v.total), 0),
    });
  }
  const maxBarra = Math.max(...ultimos7.map((d) => d.total), 1);

  return (
    <div className="space-y-5 animate-fade-in">
      <h1 className="font-serif text-2xl text-cafe-800">Reportes</h1>

      {/* Tarjetas de ingresos */}
      <div className="grid grid-cols-2 gap-3">
        <div className="tarjeta p-4 bg-cafe-700 text-crema-50">
          <div className="w-10 h-10 rounded-xl bg-cafe-600 flex items-center justify-center mb-2">
            <TrendingUp size={20} className="text-crema-50" />
          </div>
          <p className="text-xs text-crema-100/70">Ingresos de hoy</p>
          <p className="font-serif text-2xl mt-1">{formatoMoneda(ingresoHoy)}</p>
          <p className="text-xs text-crema-100/60 mt-1">{ventasHoy.length} venta{ventasHoy.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="tarjeta p-4">
          <div className="w-10 h-10 rounded-xl bg-beige-100 flex items-center justify-center mb-2">
            <Receipt size={20} className="text-cafe-600" />
          </div>
          <p className="text-xs text-cafe-500">Ingresos totales</p>
          <p className="font-serif text-2xl text-cafe-800 mt-1">{formatoMoneda(ingresoTotal)}</p>
          <p className="text-xs text-cafe-400 mt-1">{ventas.length} venta{ventas.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* Gráfica de últimos 7 días */}
      <div className="tarjeta p-4">
        <div className="flex items-center gap-2 mb-4">
          <Calendar size={18} className="text-cafe-600" />
          <h2 className="font-serif text-lg text-cafe-800">Ventas de la semana</h2>
        </div>
        <div className="flex items-end justify-between gap-2 h-32">
          {ultimos7.map((d, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
              <div className="w-full flex-1 flex items-end">
                <div
                  className="w-full bg-gradient-to-t from-cafe-600 to-cafe-400 rounded-t-lg transition-all"
                  style={{ height: `${(d.total / maxBarra) * 100}%`, minHeight: d.total > 0 ? '8px' : '2px' }}
                />
              </div>
              <span className="text-[10px] text-cafe-400 capitalize">{d.fecha}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Productos más vendidos */}
      <div className="tarjeta p-4">
        <div className="flex items-center gap-2 mb-4">
          <Trophy size={18} className="text-amber-500" />
          <h2 className="font-serif text-lg text-cafe-800">Productos más vendidos</h2>
        </div>
        {masVendidos.length === 0 ? (
          <p className="text-sm text-cafe-400 text-center py-6">Aún no hay datos de ventas</p>
        ) : (
          <div className="space-y-3">
            {masVendidos.map((p, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                      i === 0 ? 'bg-amber-100 text-amber-700' :
                      i === 1 ? 'bg-beige-200 text-cafe-700' :
                      i === 2 ? 'bg-orange-100 text-orange-700' :
                      'bg-beige-100 text-cafe-500'
                    }`}>
                      {i + 1}
                    </span>
                    <span className="text-sm text-cafe-700 truncate">{p.nombre}</span>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="text-sm font-medium text-cafe-800">{p.cantidad} pz</span>
                    <span className="text-xs text-cafe-400 block">{formatoMoneda(p.ingresos)}</span>
                  </div>
                </div>
                <div className="h-2 bg-beige-100 rounded-full overflow-hidden ml-8">
                  <div
                    className="h-full bg-cafe-500 rounded-full transition-all"
                    style={{ width: `${(p.cantidad / maxCantidad) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Resumen de ventas recientes */}
      <div className="tarjeta p-4">
        <div className="flex items-center gap-2 mb-3">
          <BarChart3 size={18} className="text-cafe-600" />
          <h2 className="font-serif text-lg text-cafe-800">Ventas recientes</h2>
        </div>
        {ventas.length === 0 ? (
          <p className="text-sm text-cafe-400 text-center py-6">No hay ventas registradas</p>
        ) : (
          <div className="space-y-2">
            {ventas.slice(0, 6).map((v) => (
              <div key={v.id} className="flex items-center justify-between py-2 border-b border-beige-100 last:border-0">
                <div>
                  <p className="text-sm text-cafe-700">{formatoFecha(v.created_at)}</p>
                  <p className="text-xs text-cafe-400">{v.venta_detalles?.length ?? 0} producto{v.venta_detalles?.length !== 1 ? 's' : ''}</p>
                </div>
                <span className="font-serif text-cafe-800">{formatoMoneda(v.total)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function esMismoDiaDate(fecha: string, ref: Date): boolean {
  const d = new Date(fecha);
  return (
    d.getDate() === ref.getDate() &&
    d.getMonth() === ref.getMonth() &&
    d.getFullYear() === ref.getFullYear()
  );
}
