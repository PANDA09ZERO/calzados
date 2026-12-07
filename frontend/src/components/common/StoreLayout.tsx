import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import BottomNav from './BottomNav';

const StoreLayout = () => {
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] pb-24 md:pb-0">
      {!online && (
        <div className="sticky top-0 z-[60] bg-shoe-dark text-shoe-gold text-xs font-semibold text-center py-2 px-4">
          Sin conexión · Puedes seguir viendo lo guardado y tu carrito
        </div>
      )}
      <Navbar />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
};

export default StoreLayout;
