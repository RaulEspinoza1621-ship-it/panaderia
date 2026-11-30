import { useState, useEffect } from 'react';
import BarraNavegacion, { type Modulo } from '@/components/BarraNavegacion';
import { ToastProvider } from '@/components/ToastProvider';
import PanelPrincipal from '@/modulos/PanelPrincipal';
import Productos from '@/modulos/Productos';
import Ventas from '@/modulos/Ventas';
import Inventario from '@/modulos/Inventario';
import Clientes from '@/modulos/Clientes';
import Proveedores from '@/modulos/Proveedores';
import Reportes from '@/modulos/Reportes';
import TiendaPublica from '@/modulos/TiendaPublica';

function App() {
  const [modulo, setModulo] = useState<Modulo>('panel');
  const [esTiendaPublica, setEsTiendaPublica] = useState(false);

  useEffect(() => {
    const revisarHash = () => {
      setEsTiendaPublica(window.location.hash === '#/tienda');
    };
    revisarHash();
    window.addEventListener('hashchange', revisarHash);
    return () => window.removeEventListener('hashchange', revisarHash);
  }, []);

  function irATienda() {
    window.location.hash = '#/tienda';
  }

  function irAAdmin() {
    window.location.hash = '';
    setModulo('panel');
  }

  if (esTiendaPublica) {
    return (
      <ToastProvider>
        <TiendaPublica onVolverAdmin={irAAdmin} />
      </ToastProvider>
    );
  }

  return (
    <ToastProvider>
      <div className="min-h-screen bg-crema-50">
        <div className="max-w-md mx-auto min-h-screen px-4 pt-4 pb-28">
          {modulo === 'panel' && <PanelPrincipal onIrA={setModulo} />}
          {modulo === 'productos' && <Productos />}
          {modulo === 'ventas' && <Ventas />}
          {modulo === 'inventario' && <Inventario />}
          {modulo === 'clientes' && <Clientes />}
          {modulo === 'proveedores' && <Proveedores />}
          {modulo === 'reportes' && <Reportes />}
          {modulo === 'panel' && (
            <button
              onClick={irATienda}
              className="w-full mt-6 text-center text-sm text-cafe-400 hover:text-cafe-600 transition py-3"
            >
              Ver tienda pública (catálogo para clientes) →
            </button>
          )}
        </div>
        <BarraNavegacion modulo={modulo} onCambiar={setModulo} />
      </div>
    </ToastProvider>
  );
}

export default App;
