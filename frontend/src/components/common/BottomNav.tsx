import { NavLink } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { Store, Search, ShoppingCart, User } from './icons';

// Barra inferior para celular (en escritorio se usa la barra superior)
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
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none">
      <div className="pointer-events-auto mx-auto max-w-md grid grid-cols-4 gap-1 p-1.5 rounded-[1.5rem] bg-shoe-dark/95 backdrop-blur-md shadow-lift border border-white/10">
        {items.map(it => (
          <NavLink
            key={it.label}
            to={it.to}
            end={it.end}
            className={({ isActive }) =>
              `relative flex flex-col items-center gap-1 py-2 rounded-2xl text-[11px] font-semibold transition ${
                isActive ? 'bg-white/10 text-shoe-gold' : 'text-white/60'
              }`
            }
          >
            <it.icon size={20} />
            {it.label}
            {it.badge > 0 && (
              <span className="absolute top-1 left-[60%] bg-shoe-gold text-shoe-900 text-[10px] font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1">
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
