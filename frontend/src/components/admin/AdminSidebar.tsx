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

      <nav className="md:hidden px-4 py-3 flex gap-2 overflow-x-auto no-scrollbar bg-white border-b border-shoe-200 sticky top-0 z-40">
        {links.map(link => (
          <Link
            key={link.to}
            to={link.to}
            aria-current={isActive(link) ? 'page' : undefined}
            className={`shrink-0 px-3.5 py-1.5 text-sm rounded-full transition-colors ${
              isActive(link) ? 'bg-shoe-dark text-white font-semibold' : 'bg-shoe-100 text-shoe-700'
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </>
  );
};

export default AdminSidebar;
