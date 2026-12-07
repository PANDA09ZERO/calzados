import { NavLink } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { Store, Search, ShoppingCart, User } from './icons';

// Barra inferior de la tienda, visible en todos los tamaños de pantalla
const BottomNav = () => {
  const { count } = useCart();
  const { user } = useAuth();

  const items = [
    { to: '/', label: 'Inicio', icon: Store, end: true, badge: 0 },
    { to: '/catalogo', label: 'Catálogo', icon: Search, end: false, badge: 0 },
    { to: '/carrito', label: 'Carrito', icon: ShoppingCart, end: false, badge: count },
    { to: user ? '/perfil' : '/login', label: 'Cuenta', icon: User, end: false, badge: 0 }
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none">
      <div className="pointer-events-auto mx-auto max-w-md grid grid-cols-4 gap-1 p-1.5 rounded-3xl bg-white/95 backdrop-blur-md shadow-lift border border-shoe-200">
        {items.map(it => (
          <NavLink
            key={it.label}
            to={it.to}
            end={it.end}
            className={({ isActive }) =>
              `relative flex flex-col items-center gap-1 py-2 rounded-2xl text-[11px] font-medium transition-colors ${
                isActive ? 'bg-shoe-cream text-shoe-900' : 'text-shoe-500 hover:text-shoe-800'
              }`
            }
          >
            <it.icon size={20} />
            {it.label}
            {it.badge > 0 && (
              <span className="absolute top-1 left-[60%] bg-shoe-brown text-white text-[10px] font-semibold min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1">
                {it.badge}
              </span>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;
