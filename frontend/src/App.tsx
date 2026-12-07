import { Routes, Route, Navigate } from 'react-router-dom';
import StoreLayout from './components/common/StoreLayout';
import { useAuth } from './context/AuthContext';

// Páginas de la tienda
import Home from './pages/store/Home';
import Catalog from './pages/store/Catalog';
import ProductDetail from './pages/store/ProductDetail';
import Cart from './pages/store/Cart';
import MyOrders from './pages/store/MyOrders';

// Páginas de autenticación
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Profile from './pages/auth/Profile';

// Páginas del admin
import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/Products';
import AdminOrders from './pages/admin/Orders';
import AdminClients from './pages/admin/Clients';
import AdminInventory from './pages/admin/Inventory';
import AdminPromotions from './pages/admin/Promotions';
import AdminUsers from './pages/admin/Users';
import AdminReports from './pages/admin/Reports';
import AdminAudit from './pages/admin/Audit';
import AdminConfig from './pages/admin/Config';

const ProtectedRoute = ({ children, roles }: { children: JSX.Element; roles?: string[] }) => {
  const { user, isAdmin, isVendedor, isAlmacenero } = useAuth();
  if (!user) return <Navigate to="/login" replace />;

  if (roles) {
    const hasRole = roles.some(r =>
      (r === 'administrador' && isAdmin) ||
      (r === 'vendedor' && isVendedor) ||
      (r === 'almacenero' && isAlmacenero)
    );
    if (!hasRole) return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <Routes>
      {/* Tienda + autenticación con Navbar/Footer */}
      <Route element={<StoreLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/catalogo" element={<Catalog />} />
        <Route path="/producto/:id" element={<ProductDetail />} />
        <Route path="/carrito" element={<Cart />} />
        <Route path="/mis-pedidos" element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />

        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Register />} />
        <Route path="/perfil" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      </Route>

      {/* Admin sin Navbar/Footer */}
      <Route path="/admin" element={<ProtectedRoute roles={['administrador', 'vendedor', 'almacenero']}><AdminLayout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="productos" element={<AdminProducts />} />
        <Route path="pedidos" element={<AdminOrders />} />
        <Route path="clientes" element={<ProtectedRoute roles={['administrador', 'vendedor']}><AdminClients /></ProtectedRoute>} />
        <Route path="inventario" element={<ProtectedRoute roles={['administrador', 'almacenero']}><AdminInventory /></ProtectedRoute>} />
        <Route path="promociones" element={<ProtectedRoute roles={['administrador', 'vendedor']}><AdminPromotions /></ProtectedRoute>} />
        <Route path="usuarios" element={<ProtectedRoute roles={['administrador']}><AdminUsers /></ProtectedRoute>} />
        <Route path="reportes" element={<ProtectedRoute roles={['administrador', 'vendedor']}><AdminReports /></ProtectedRoute>} />
        <Route path="auditoria" element={<ProtectedRoute roles={['administrador']}><AdminAudit /></ProtectedRoute>} />
        <Route path="configuracion" element={<ProtectedRoute roles={['administrador']}><AdminConfig /></ProtectedRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;