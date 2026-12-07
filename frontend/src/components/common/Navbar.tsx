import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useState } from 'react';
import { Sneaker, ShoppingCart, Truck, Settings, Zap } from './icons';

const Navbar = () => {
  const { user, logout, isAdmin, isVendedor, isAlmacenero } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const [userMenu, setUserMenu] = useState(false);

  const isStaff = isAdmin || isVendedor || isAlmacenero;

  const handleLogout = () => {
    logout();
    setUserMenu(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 text-sm font-medium transition-colors ${
      isActive ? 'text-shoe-gold' : 'text-white/80 hover:text-white'
    }`;

  return (
    <>
      <div className="hidden md:flex bg-shoe-gold text-shoe-900 text-center text-xs font-semibold px-4 py-2 tracking-wide items-center justify-center gap-2 flex-wrap">
        <span className="inline-flex items-center gap-1.5">
          <Truck size={14} /> Envío gratis en compras desde S/ 199
        </span>
        <span className="text-shoe-900/40">·</span>
        <span className="inline-flex items-center gap-1.5">
          <Zap size={14} /> 10% OFF pagando por Yape
        </span>
      </div>

      <nav className="bg-shoe-dark/95 backdrop-blur-md shadow-lg sticky top-0 z-50 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-14 md:h-16">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="w-9 h-9 md:w-10 md:h-10 rounded-2xl bg-gradient-to-br from-shoe-tan to-shoe-brown flex items-center justify-center text-white shadow-md shrink-0">
                <Sneaker size={20} />
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-serif text-base md:text-lg font-bold text-white tracking-tight">
                  Tienda de <span className="text-shoe-gold">Calzado</span>
                </span>
                <span className="hidden md:block text-[10px] text-white/50 tracking-[0.25em] uppercase mt-1">
                  Calzado con carácter
                </span>
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              <NavLink to="/" className={navLinkClass} end>Inicio</NavLink>
              <NavLink to="/catalogo" className={navLinkClass}>Catálogo</NavLink>
              {isStaff && (
                <NavLink to="/admin" className={navLinkClass}>Panel Admin</NavLink>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/carrito"
                className="hidden md:flex relative p-2.5 rounded-full hover:bg-white/10 transition"
                title="Carrito"
              >
                <ShoppingCart size={21} className="text-white/90" />
                {count > 0 && (
                  <span className="absolute -top-1 -right-1 bg-shoe-gold text-shoe-900 text-[11px] font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1 animate-pop">
                    {count}
                  </span>
                )}
              </Link>

              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenu(!userMenu)}
                    className="flex items-center gap-2 text-sm text-white hover:text-shoe-tan transition"
                  >
                    <span className="w-8 h-8 rounded-full bg-gradient-to-br from-shoe-tan to-shoe-brown flex items-center justify-center font-bold text-white shadow-inner">
                      {user.nombre[0]}{user.apellido ? user.apellido[0] : ''}
                    </span>
                    <span className="hidden lg:block">{user.nombre.split(' ')[0]}</span>
                  </button>
                  {userMenu && (
                    <div className="absolute right-0 top-full mt-3 w-56 bg-white rounded-2xl shadow-lift border border-shoe-200 py-2 z-50 animate-fade-in origin-top-right">
                      <div className="px-4 py-2 border-b border-shoe-100">
                        <p className="text-sm font-bold text-shoe-900 text-left">
                          {user.nombre} {user.apellido}
                        </p>
                        <p className="text-xs text-shoe-muted truncate">{user.email}</p>
                      </div>
                      <Link to="/perfil" onClick={() => setUserMenu(false)} className="block px-4 py-2.5 text-sm text-shoe-700 hover:bg-shoe-50">Mi perfil</Link>
                      <Link to="/mis-pedidos" onClick={() => setUserMenu(false)} className="block px-4 py-2.5 text-sm text-shoe-700 hover:bg-shoe-50">Mis pedidos</Link>
                      {isStaff && (
                        <Link to="/admin" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-shoe-700 hover:bg-shoe-50">
                          <Settings size={15} /> Panel admin
                        </Link>
                      )}
                      <button
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                      >
                        Cerrar sesión
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="hidden md:flex items-center gap-2">
                  <Link to="/login" className="px-4 py-2 text-sm text-white/85 hover:text-white transition">
                    Iniciar sesión
                  </Link>
                  <Link to="/registro" className="px-4 py-2 text-sm bg-shoe-gold text-shoe-900 rounded-full font-semibold hover:bg-amber-400 transition shadow-md">
                    Registrarse
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
