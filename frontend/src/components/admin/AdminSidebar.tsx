import { Link, useLocation } from 'react-router-dom';
import {
  Sneaker, Chart, Package, ShoppingCart, Users, ClipboardList, Tag, User, TrendingUp, Clock, Settings
} from '../../components/common/icons';

const links = [
  { to: '/admin', label: 'Dashboard', icon: Chart, end: true },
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

const AdminSidebar = () => {
  const location = useLocation();

  return (
    <aside className="w-64 bg-gradient-to-b from-shoe-dark to-shoe-brown text-white flex flex-col shrink-0 sticky top-0 h-screen">
      <div className="p-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur flex items-center justify-center border border-white/10">
            <Sneaker size={22} className="text-shoe-gold" />
          </span>
          <div>
            <p className="font-serif text-base font-bold leading-tight">
              Tienda de <span className="text-shoe-gold">Calzado</span>
            </p>
            <p className="text-[11px] text-white/50 tracking-wide">Panel de administración</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 py-4 space-y-1 overflow-y-auto px-3">
        {links.map(link => {
          const active = link.end
            ? location.pathname === link.to
            : location.pathname.startsWith(link.to);
          return (
            <Link
              key={link.to}
              to={link.to}
              className={`flex items-center gap-3 px-3.5 py-2.5 text-sm rounded-xl transition-all ${
                active
                  ? 'bg-shoe-gold text-shoe-900 font-bold shadow-lg'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              <link.icon size={17} className={active ? '' : 'opacity-80'} />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <Link
          to="/"
          className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-white/10 hover:bg-white/20 rounded-xl transition"
        >
          Ver tienda
        </Link>
      </div>
    </aside>
  );
};

export default AdminSidebar;