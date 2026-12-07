import { Outlet } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { useAuth } from '../../context/AuthContext';

const AdminLayout = () => {
  const { user } = useAuth();
  const hoy = new Date().toLocaleDateString('es-PE', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      <AdminSidebar />
      <div className="flex-1 px-6 md:px-8 py-7 overflow-x-hidden">
        <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-shoe-muted capitalize">{hoy} · Panel de administración</p>
            <h1 className="mt-1 font-serif text-3xl font-bold text-shoe-dark capitalize">
              Hola, {user?.nombre} {user?.apellido}
            </h1>
          </div>
          <span className="badge bg-shoe-brown text-white">{user?.rol?.nombre}</span>
        </header>
        <div className="animate-fade-in">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;