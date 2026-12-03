import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BarChart3, ClipboardList, Bike, LogOut, Wheat, PackageCheck,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { ToastProvider } from '@/components/ToastProvider';
import { ProveedorAdmin } from '@/admin/Autenticacion';
import Reportes from '@/modulos/Reportes';
import Pedidos from '@/modulos/Pedidos';
import Repartidores from '@/modulos/Repartidores';
import Entregas from '@/modulos/Entregas';

type ModuloOps = 'reportes' | 'pedidos' | 'entregas' | 'repartidores';

const items: { id: ModuloOps; etiqueta: string; icono: React.ReactNode }[] = [
  { id: 'reportes', etiqueta: 'Reportes', icono: <BarChart3 size={20} /> },
  { id: 'pedidos', etiqueta: 'Pedidos', icono: <ClipboardList size={20} /> },
  { id: 'entregas', etiqueta: 'Entregas', icono: <PackageCheck size={20} /> },
  { id: 'repartidores', etiqueta: 'Repartidores', icono: <Bike size={20} /> },
];

function AppOperaciones() {
  const [modulo, setModulo] = useState<ModuloOps>('reportes');

  useEffect(() => {
    document.title = 'Panadería — Operaciones';
  }, []);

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
              <p className="text-crema-100/60 text-[11px]">Operaciones</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {items.map((item) => {
            const activo = modulo === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setModulo(item.id)}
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
          <BotonSalir />
        </div>
      </aside>

      {/* Contenido */}
      <div className="flex-1 lg:ml-60">
        <div className="max-w-md lg:max-w-5xl mx-auto min-h-screen px-4 pt-4 pb-28 lg:pb-10">
          {modulo === 'reportes' && <Reportes />}
          {modulo === 'pedidos' && <Pedidos />}
          {modulo === 'entregas' && <Entregas />}
          {modulo === 'repartidores' && <Repartidores />}
        </div>
      </div>

      {/* Barra inferior (móvil) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-beige-100">
        <div className="max-w-md mx-auto px-2 py-1.5 grid grid-cols-4 gap-1">
          {items.map((item) => {
            const activo = modulo === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setModulo(item.id)}
                className={`flex flex-col items-center justify-center py-2 rounded-xl transition-all active:scale-90 ${
                  activo ? 'text-cafe-700 bg-beige-100' : 'text-cafe-300'
                }`}
              >
                {item.icono}
                <span className="text-[9px] mt-0.5 font-medium leading-none">{item.etiqueta}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Cerrar sesión (móvil) */}
      <div className="lg:hidden fixed top-3 right-3 z-50">
        <BotonSalir />
      </div>
    </div>
  );
}

function BotonSalir() {
  async function salir() {
    await supabase.auth.signOut();
  }
  return (
    <button
      onClick={salir}
      className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-crema-100/70 hover:bg-cafe-700 hover:text-crema-50 transition lg:px-4"
    >
      <LogOut size={18} /> Cerrar sesión
    </button>
  );
}

function OperacionesMain() {
  return (
    <ToastProvider>
      <ProveedorAdmin>
        <AppOperaciones />
      </ProveedorAdmin>
    </ToastProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <OperacionesMain />
  </StrictMode>
);
