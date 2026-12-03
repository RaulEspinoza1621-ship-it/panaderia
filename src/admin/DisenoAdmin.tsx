import { useState, type ReactNode } from 'react';
import {
  Home, Croissant, ShoppingCart, Boxes, Users, Truck, BarChart3,
  ClipboardList, LogOut, Wheat,
} from 'lucide-react';
import BarraNavegacion, { type Modulo } from '@/components/BarraNavegacion';
import { useSesionAdmin } from '@/admin/Autenticacion';

const items: { id: Modulo; etiqueta: string; icono: ReactNode }[] = [
  { id: 'panel', etiqueta: 'Panel', icono: <Home size={20} /> },
  { id: 'pedidos', etiqueta: 'Pedidos', icono: <ClipboardList size={20} /> },
  { id: 'productos', etiqueta: 'Productos', icono: <Croissant size={20} /> },
  { id: 'ventas', etiqueta: 'Ventas', icono: <ShoppingCart size={20} /> },
  { id: 'inventario', etiqueta: 'Inventario', icono: <Boxes size={20} /> },
  { id: 'clientes', etiqueta: 'Clientes', icono: <Users size={20} /> },
  { id: 'proveedores', etiqueta: 'Proveedores', icono: <Truck size={20} /> },
  { id: 'reportes', etiqueta: 'Reportes', icono: <BarChart3 size={20} /> },
];

export default function DisenoAdmin({
  modulo,
  onCambiar,
  children,
}: {
  modulo: Modulo;
  onCambiar: (m: Modulo) => void;
  children: ReactNode;
}) {
  const { cerrarSesion } = useSesionAdmin();

  return (
    <div className="min-h-screen bg-crema-50 lg:flex">
      {/* Barra lateral (escritorio) */}
      <aside className="hidden lg:flex flex-col w-60 fixed inset-y-0 left-0 bg-cafe-800 text-crema-50 z-40">
        <div className="px-5 pt-6 pb-5 border-b border-cafe-700">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-crema-50 flex items-center justify-center shadow-md">
              <Wheat size={22} className="text-cafe-700" />
            </div>
            <div>
              <h1 className="font-serif text-lg leading-tight">Panadería</h1>
              <p className="text-crema-100/60 text-[11px]">Administración</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {items.map((item) => {
            const activo = modulo === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onCambiar(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                  activo
                    ? 'bg-crema-50 text-cafe-800 shadow-md'
                    : 'text-crema-100/70 hover:bg-cafe-700 hover:text-crema-50'
                }`}
              >
                {item.icono}
                {item.etiqueta}
              </button>
            );
          })}
        </nav>
        <div className="px-3 pb-4 border-t border-cafe-700 pt-3">
          <button
            onClick={cerrarSesion}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-crema-100/70 hover:bg-cafe-700 hover:text-crema-50 transition"
          >
            <LogOut size={18} /> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Contenido */}
      <div className="flex-1 lg:ml-60">
        <div className="max-w-md lg:max-w-5xl mx-auto min-h-screen px-4 pt-4 pb-28 lg:pb-10">
          {children}
        </div>
      </div>

      {/* Barra inferior (móvil) */}
      <div className="lg:hidden">
        <BarraNavegacion modulo={modulo} onCambiar={onCambiar} />
      </div>

      {/* Cerrar sesión flotante en móvil */}
      <button
        onClick={cerrarSesion}
        className="lg:hidden fixed top-3 right-3 z-50 w-10 h-10 rounded-full bg-white/90 shadow-suave text-cafe-600 flex items-center justify-center active:scale-90 transition"
        aria-label="Cerrar sesión"
      >
        <LogOut size={18} />
      </button>
    </div>
  );
}
