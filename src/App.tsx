import { useState, useEffect } from 'react';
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
import TiendaPublica from '@/modulos/TiendaPublica';

type Vista = 'clientes' | 'admin' | null;

function App() {
  const [modulo, setModulo] = useState<Modulo>('panel');
  const [vista, setVista] = useState<Vista>(null);

  useEffect(() => {
    const revisarHash = () => {
      const hash = window.location.hash;
      if (hash === '#/admin') setVista('admin');
      else setVista('clientes');
    };
    revisarHash();
    window.addEventListener('hashchange', revisarHash);
    return () => window.removeEventListener('hashchange', revisarHash);
  }, []);

  // Vista de clientes: la app completa para el público (predeterminada)
  if (vista === 'clientes') {
    return (
      <ToastProvider>
        <TiendaPublica />
      </ToastProvider>
    );
  }

  // Vista de administración: solo accesible en #/admin (dirección privada)
  if (vista === 'admin') {
    return (
      <ToastProvider>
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
      </ToastProvider>
    );
  }

  // Mientras se detecta la vista
  return null;
}

export default App;
