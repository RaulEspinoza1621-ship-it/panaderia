import { useState, useEffect } from 'react';
import { ToastProvider } from '@/components/ToastProvider';
import { ProveedorAdmin } from '@/admin/Autenticacion';
import DisenoAdmin from '@/admin/DisenoAdmin';
import type { Modulo } from '@/components/BarraNavegacion';
import PanelPrincipal from '@/modulos/PanelPrincipal';
import Pedidos from '@/modulos/Pedidos';
import Productos from '@/modulos/Productos';
import Ventas from '@/modulos/Ventas';
import Inventario from '@/modulos/Inventario';
import Clientes from '@/modulos/Clientes';
import Proveedores from '@/modulos/Proveedores';
import Reportes from '@/modulos/Reportes';

function PanelAdmin() {
  const [modulo, setModulo] = useState<Modulo>('panel');

  useEffect(() => {
    document.title = 'Panadería — Administración';
  }, []);

  return (
    <DisenoAdmin modulo={modulo} onCambiar={setModulo}>
      {modulo === 'panel' && <PanelPrincipal onIrA={setModulo} />}
      {modulo === 'pedidos' && <Pedidos />}
      {modulo === 'productos' && <Productos />}
      {modulo === 'ventas' && <Ventas />}
      {modulo === 'inventario' && <Inventario />}
      {modulo === 'clientes' && <Clientes />}
      {modulo === 'proveedores' && <Proveedores />}
      {modulo === 'reportes' && <Reportes />}
    </DisenoAdmin>
  );
}

export default function AdminMain() {
  return (
    <ToastProvider>
      <ProveedorAdmin>
        <PanelAdmin />
      </ProveedorAdmin>
    </ToastProvider>
  );
}
