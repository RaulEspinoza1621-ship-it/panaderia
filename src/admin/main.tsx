import { useState } from 'react';
import BarraNavegacion, { type Modulo } from '@/components/BarraNavegacion';
import { ToastProvider } from '@/components/ToastProvider';
import PanelPrincipal from '@/modulos/PanelPrincipal';
import Pedidos from '@/modulos/Pedidos';
import Productos from '@/modulos/Productos';
import Ventas from '@/modulos/Ventas';
import Inventario from '@/modulos/Inventario';
import Clientes from '@/modulos/Clientes';
import Proveedores from '@/modulos/Proveedores';
import Reportes from '@/modulos/Reportes';

function AdminApp() {
  const [modulo, setModulo] = useState<Modulo>('panel');

  return (
    <div className="min-h-screen bg-crema-50">
      <div className="max-w-md mx-auto min-h-screen px-4 pt-4 pb-28">
        {modulo === 'panel' && <PanelPrincipal onIrA={setModulo} />}
        {modulo === 'pedidos' && <Pedidos />}
        {modulo === 'productos' && <Productos />}
        {modulo === 'ventas' && <Ventas />}
        {modulo === 'inventario' && <Inventario />}
        {modulo === 'clientes' && <Clientes />}
        {modulo === 'proveedores' && <Proveedores />}
        {modulo === 'reportes' && <Reportes />}
      </div>
      <BarraNavegacion modulo={modulo} onCambiar={setModulo} />
    </div>
  );
}

export default function AdminMain() {
  return (
    <ToastProvider>
      <AdminApp />
    </ToastProvider>
  );
}
