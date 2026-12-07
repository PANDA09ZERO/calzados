import { Outlet } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { useAuth } from '../../context/AuthContext';

const AdminLayout = () => {
  const { user } = useAuth();
  const hoy = new Date().toLocaleDateString('es-PE', {
    weekday: 'long', day: 'numeric', month: 'long'
  });

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-shoe-50">
      <AdminSidebar />
      <div className="flex-1 min-w-0 px-4 md:px-8 pt-6 pb-28 md:py-8">
        <header className="mb-6 md:mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm text-shoe-muted capitalize">{hoy}</p>
            <h1 className="mt-1 font-serif text-2xl md:text-3xl font-semibold text-shoe-900 capitalize">
              Hola, {user?.nombre}
            </h1>
          </div>
          <span className="badge bg-white border border-shoe-200 text-shoe-700">{user?.rol?.nombre}</span>
        </header>
        <Outlet />
      </div>
    </div>
  );
};

export default AdminLayout;
