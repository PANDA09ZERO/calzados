import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Sneaker, Chart, Package, ShoppingCart, Users, ClipboardList, Tag, User, TrendingUp, Clock, Settings
} from '../../components/common/icons';

const links = [
  { to: '/admin', label: 'Resumen', icon: Chart, end: true },
  { to: '/admin/productos', label: 'Productos', icon: Package },
  { to: '/admin/pedidos', label: 'Pedidos', icon: ShoppingCart },
  { to: '/admin/clientes', label: 'Clientes', icon: Users },
  { to: '/admin/inventario', label: 'Inventario', icon: ClipboardList },
  { to: '/admin/promociones', label: 'Promociones', icon: Tag },
  { to: '/admin/usuarios', label: 'Usuarios', icon: User },
  { to: '/admin/reportes', label: 'Reportes', icon: TrendingUp },
  { to: '/admin/auditoria', label: 'Auditoría', icon: Clock },
  { to: '/admin/configuracion', label: 'Configuración', icon: Settings }
];

// Escritorio: columna lateral. Celular: fila deslizable arriba.
const AdminSidebar = () => {
  const location = useLocation();
  const [more, setMore] = useState(false);
  const principales = links.slice(0, 4);
  const resto = links.slice(4);
  const isActive = (link: (typeof links)[number]) =>
    link.end ? location.pathname === link.to : location.pathname.startsWith(link.to);

  return (
    <>
      <aside className="hidden md:flex w-60 shrink-0 flex-col sticky top-0 h-screen bg-white border-r border-shoe-200 px-4 py-6">
        <div className="flex items-center gap-3 px-2">
          <span className="w-10 h-10 rounded-2xl bg-shoe-cream flex items-center justify-center text-shoe-brown">
            <Sneaker size={20} />
          </span>
          <div className="leading-tight">
            <p className="font-serif text-base font-semibold text-shoe-900">Tienda de Calzado</p>
            <p className="text-xs text-shoe-muted">Administración</p>
          </div>
        </div>

        <nav className="mt-7 flex-1 space-y-1 overflow-y-auto">
          {links.map(link => (
            <Link
              key={link.to}
              to={link.to}
              aria-current={isActive(link) ? 'page' : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 text-sm rounded-xl transition-colors ${
                isActive(link)
                  ? 'bg-shoe-dark text-white font-semibold'
                  : 'text-shoe-700 hover:bg-shoe-100'
              }`}
            >
              <link.icon size={17} />
              {link.label}
            </Link>
          ))}
        </nav>

        <Link to="/" className="mt-4 text-center text-sm font-medium text-shoe-700 rounded-xl border border-shoe-200 py-2.5 hover:bg-shoe-100 transition-colors">
          Ver tienda
        </Link>
      </aside>

      {/* Celular: barra inferior con las secciones principales y "Más" para el resto */}
      {more && (
        <>
          <div className="md:hidden fixed inset-0 z-40 bg-shoe-dark/20" onClick={() => setMore(false)} />
          <div className="md:hidden fixed bottom-24 inset-x-3 z-50 bg-white rounded-3xl border border-shoe-200 shadow-lift p-3 grid grid-cols-2 gap-2">
            {resto.map(link => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMore(false)}
                aria-current={isActive(link) ? 'page' : undefined}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-2xl text-sm ${
                  isActive(link) ? 'bg-shoe-dark text-white' : 'text-shoe-800 hover:bg-shoe-100'
                }`}
              >
                <link.icon size={17} />
                {link.label}
              </Link>
            ))}
          </div>
        </>
      )}

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none">
        <div className="pointer-events-auto mx-auto max-w-md grid grid-cols-5 gap-1 p-1.5 rounded-3xl bg-white/95 backdrop-blur-md shadow-lift border border-shoe-200">
          {principales.map(link => (
            <Link
              key={link.to}
              to={link.to}
              aria-current={isActive(link) ? 'page' : undefined}
              className={`flex flex-col items-center gap-1 py-2 rounded-2xl text-[11px] font-medium transition-colors ${
                isActive(link) ? 'bg-shoe-cream text-shoe-900' : 'text-shoe-500'
              }`}
            >
              <link.icon size={19} />
              {link.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => setMore(v => !v)}
            aria-expanded={more}
            className={`flex flex-col items-center gap-1 py-2 rounded-2xl text-[11px] font-medium transition-colors ${
              more || resto.some(isActive) ? 'bg-shoe-cream text-shoe-900' : 'text-shoe-500'
            }`}
          >
            <Settings size={19} />
            Más
          </button>
        </div>
      </nav>
    </>
  );
};

export default AdminSidebar;
