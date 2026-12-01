import { useEffect, useState } from 'react';
import {
  Croissant, ShoppingCart, Boxes, Users, Truck, BarChart3,
  TrendingUp, Package, AlertTriangle, ArrowRight, Wheat, ClipboardList,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatoMoneda, esMismoDia } from '@/lib/formato';
import type { Producto, Venta } from '@/lib/tipos';
import type { Modulo } from '@/components/BarraNavegacion';
import { Cargando } from '@/components/Estados';

type Props = {
  onIrA: (m: Modulo) => void;
};

export default function PanelPrincipal({ onIrA }: Props) {
  const [ventasHoy, setVentasHoy] = useState(0);
  const [totalProductos, setTotalProductos] = useState(0);
  const [bajoInventario, setBajoInventario] = useState<Producto[]>([]);
  const [pedidosPendientes, setPedidosPendientes] = useState(0);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  async function cargarDatos() {
    setCargando(true);
    const { data: ventas } = await supabase.from('ventas').select('total, created_at');
    const { data: productos } = await supabase
      .from('productos')
      .select('id, nombre, cantidad, minimo, precio, imagen_url, categoria_id, created_at');
    const { count: pendientes } = await supabase
      .from('pedidos')
      .select('*', { count: 'exact', head: true })
      .eq('estado', 'pendiente');
    setPedidosPendientes(pendientes ?? 0);

    const ventasDeHoy = (ventas as Venta[] | null)?.filter((v) => esMismoDia(v.created_at)) ?? [];
    setVentasHoy(ventasDeHoy.reduce((s, v) => s + Number(v.total), 0));
    setTotalProductos(productos?.length ?? 0);
    setBajoInventario(
      (productos as Producto[] ?? []).filter((p) => p.cantidad <= p.minimo).sort((a, b) => a.cantidad - b.cantidad)
    );
    setCargando(false);
  }

  if (cargando) return <Cargando mensaje="Cargando resumen..." />;

  const accesos: { modulo: Modulo; etiqueta: string; icono: React.ReactNode; color: string }[] = [
    { modulo: 'pedidos', etiqueta: 'Pedidos', icono: <ClipboardList size={22} />, color: 'bg-cafe-100 text-cafe-700' },
    { modulo: 'productos', etiqueta: 'Productos', icono: <Croissant size={22} />, color: 'bg-beige-200 text-cafe-700' },
    { modulo: 'ventas', etiqueta: 'Registrar Venta', icono: <ShoppingCart size={22} />, color: 'bg-beige-200 text-cafe-700' },
    { modulo: 'inventario', etiqueta: 'Inventario', icono: <Boxes size={22} />, color: 'bg-cafe-100 text-cafe-700' },
    { modulo: 'clientes', etiqueta: 'Clientes', icono: <Users size={22} />, color: 'bg-beige-200 text-cafe-700' },
    { modulo: 'proveedores', etiqueta: 'Proveedores', icono: <Truck size={22} />, color: 'bg-cafe-100 text-cafe-700' },
    { modulo: 'reportes', etiqueta: 'Reportes', icono: <BarChart3 size={22} />, color: 'bg-beige-200 text-cafe-700' },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Encabezado con logo */}
      <div className="bg-gradient-to-br from-cafe-700 to-cafe-800 rounded-3xl p-5 shadow-media relative overflow-hidden">
        <div className="absolute -right-6 -top-6 text-cafe-600/20">
          <Wheat size={120} />
        </div>
        <div className="relative">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-12 h-12 rounded-2xl bg-crema-50 flex items-center justify-center shadow-md">
              <Croissant size={26} className="text-cafe-700" />
            </div>
            <div>
              <h1 className="font-serif text-2xl text-crema-50 leading-tight">Panadería</h1>
              <p className="text-crema-100/80 text-xs">Sistema de administración</p>
            </div>
          </div>
        </div>
      </div>

      {/* Resumen de ventas */}
      <div className="tarjeta p-5">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm text-cafe-500 font-medium">Ventas de hoy</span>
          <div className="w-9 h-9 rounded-xl bg-green-50 flex items-center justify-center">
            <TrendingUp size={18} className="text-green-600" />
          </div>
        </div>
        <p className="font-serif text-3xl text-cafe-800">{formatoMoneda(ventasHoy)}</p>
      </div>

      {/* Tarjetas de resumen */}
      <div className="grid grid-cols-2 gap-3">
        <div className="tarjeta p-4">
          <div className="w-10 h-10 rounded-xl bg-beige-100 flex items-center justify-center mb-2">
            <Package size={20} className="text-cafe-600" />
          </div>
          <p className="font-serif text-2xl text-cafe-800">{totalProductos}</p>
          <p className="text-xs text-cafe-500">Productos registrados</p>
        </div>
        <button
          onClick={() => onIrA('inventario')}
          className="tarjeta p-4 text-left active:scale-95 transition-transform"
        >
          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center mb-2">
            <AlertTriangle size={20} className="text-red-500" />
          </div>
          <p className="font-serif text-2xl text-cafe-800">{bajoInventario.length}</p>
          <p className="text-xs text-cafe-500">Existencias bajas</p>
        </button>
      </div>

      {/* Pedidos pendientes de clientes */}
      {pedidosPendientes > 0 && (
        <button
          onClick={() => onIrA('pedidos')}
          className="tarjeta p-4 w-full bg-amber-50 border-amber-200 text-left active:scale-95 transition-transform"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                <ClipboardList size={20} className="text-amber-600" />
              </div>
              <div>
                <p className="font-medium text-amber-800">Pedidos de clientes</p>
                <p className="text-xs text-amber-600">
                  {pedidosPendientes} pendiente{pedidosPendientes !== 1 ? 's' : ''} de atender
                </p>
              </div>
            </div>
            <ArrowRight size={18} className="text-amber-600" />
          </div>
        </button>
      )}

      {/* Productos con pocas existencias */}
      {bajoInventario.length > 0 && (
        <div className="tarjeta p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={18} className="text-amber-500" />
            <h2 className="font-serif text-lg text-cafe-800">Existencias bajas</h2>
          </div>
          <div className="space-y-2">
            {bajoInventario.slice(0, 4).map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-beige-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {p.imagen_url ? (
                    <img src={p.imagen_url} alt={p.nombre} className="w-full h-full object-cover" />
                  ) : (
                    <Croissant size={18} className="text-cafe-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-cafe-700 truncate">{p.nombre}</p>
                  <p className="text-xs text-cafe-400">{p.cantidad} unidades</p>
                </div>
                <span className="badge bg-red-50 text-red-600">{p.cantidad} left</span>
              </div>
            ))}
          </div>
          <button
            onClick={() => onIrA('inventario')}
            className="btn-fantasma w-full mt-3 text-sm"
          >
            Ver inventario completo <ArrowRight size={16} />
          </button>
        </div>
      )}

      {/* Accesos rápidos */}
      <div>
        <h2 className="font-serif text-lg text-cafe-800 mb-3 px-1">Accesos rápidos</h2>
        <div className="grid grid-cols-3 gap-3">
          {accesos.map((a) => (
            <button
              key={a.modulo}
              onClick={() => onIrA(a.modulo)}
              className="tarjeta p-3 flex flex-col items-center gap-2 active:scale-95 transition-transform"
            >
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${a.color}`}>
                {a.icono}
              </div>
              <span className="text-[11px] text-cafe-600 font-medium text-center leading-tight">
                {a.etiqueta}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
