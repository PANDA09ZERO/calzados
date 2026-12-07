import api from './api';
import { User, Product, ProductInput, Category, Brand, Promotion, Order, DashboardData, InventoryMovement, Notification, AuditLog } from '../types';

export const authService = {
  login: async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    return res.data;
  },
  register: async (data: Omit<User, 'id' | 'activo' | 'rolId'> & { password: string }) => {
    const res = await api.post('/auth/register', data);
    return res.data;
  },
  me: async () => {
    const res = await api.get('/auth/me');
    return res.data;
  },
  updateProfile: async (data: Partial<User>) => {
    const res = await api.put('/users/perfil', data);
    return res.data;
  },
  changePassword: async (passwordActual: string, nuevaPassword: string) => {
    const res = await api.put('/users/perfil/contrasena', { passwordActual, nuevaPassword });
    return res.data;
  }
};

export const productService = {
  getAll: async (params?: Record<string, unknown>) => {
    const res = await api.get('/products', { params });
    return res.data;
  },
  getById: async (id: number) => {
    const res = await api.get(`/products/${id}`);
    return res.data;
  },
  create: async (data: ProductInput) => {
    const res = await api.post('/products', data);
    return res.data;
  },
  update: async (id: number, data: ProductInput) => {
    const res = await api.put(`/products/${id}`, data);
    return res.data;
  },
  toggleActive: async (id: number) => {
    const res = await api.patch(`/products/${id}/activo`);
    return res.data;
  },
  getStockEstados: async () => {
    const res = await api.get('/products/stock/estados');
    return res.data;
  }
};

export const categoryService = {
  getAll: async () => {
    const res = await api.get('/categories');
    return res.data;
  },
  create: async (data: Partial<Category>) => {
    const res = await api.post('/categories', data);
    return res.data;
  },
  update: async (id: number, data: Partial<Category>) => {
    const res = await api.put(`/categories/${id}`, data);
    return res.data;
  },
  toggleActive: async (id: number) => {
    const res = await api.patch(`/categories/${id}/activo`);
    return res.data;
  }
};

export const brandService = {
  getAll: async () => {
    const res = await api.get('/brands');
    return res.data;
  },
  create: async (data: Partial<Brand>) => {
    const res = await api.post('/brands', data);
    return res.data;
  },
  update: async (id: number, data: Partial<Brand>) => {
    const res = await api.put(`/brands/${id}`, data);
    return res.data;
  },
  toggleActive: async (id: number) => {
    const res = await api.patch(`/brands/${id}/activo`);
    return res.data;
  }
};

export const orderService = {
  getAll: async (params?: Record<string, unknown>) => {
    const res = await api.get('/orders', { params });
    return res.data;
  },
  getById: async (id: number) => {
    const res = await api.get(`/orders/${id}`);
    return res.data;
  },
  getMine: async () => {
    const res = await api.get('/orders/mios');
    return res.data;
  },
  create: async (data: { items: { varianteId: number; cantidad: number }[]; observaciones?: string }) => {
    const res = await api.post('/orders', data);
    return res.data;
  },
  updateStatus: async (id: number, estado: string) => {
    const res = await api.patch(`/orders/${id}/estado`, { estado });
    return res.data;
  },
  cancel: async (id: number) => {
    const res = await api.post(`/orders/${id}/cancelar`);
    return res.data;
  },
  getWhatsAppLink: async (id: number) => {
    const res = await api.get(`/orders/${id}/whatsapp`);
    return res.data;
  }
};

export const inventoryService = {
  getStock: async (params?: Record<string, unknown>) => {
    const res = await api.get('/inventory/stock', { params });
    return res.data;
  },
  getMovements: async (params?: Record<string, unknown>) => {
    const res = await api.get('/inventory/movimientos', { params });
    return res.data;
  },
  registerMovement: async (data: { varianteId: number; tipo: string; cantidad: number; motivo?: string }) => {
    const res = await api.post('/inventory/movimientos', data);
    return res.data;
  },
  getAlerts: async () => {
    const res = await api.get('/inventory/alertas');
    return res.data;
  }
};

export const promotionService = {
  getAll: async () => {
    const res = await api.get('/promotions');
    return res.data;
  },
  getActive: async () => {
    const res = await api.get('/promotions/activas');
    return res.data;
  },
  create: async (data: Partial<Promotion>) => {
    const res = await api.post('/promotions', data);
    return res.data;
  },
  update: async (id: number, data: Partial<Promotion>) => {
    const res = await api.put(`/promotions/${id}`, data);
    return res.data;
  },
  toggleActive: async (id: number) => {
    const res = await api.patch(`/promotions/${id}/activo`);
    return res.data;
  },
  validateCode: async (codigo: string) => {
    const res = await api.post('/promotions/validar', { codigo });
    return res.data;
  }
};

export const clientService = {
  getAll: async (params?: Record<string, unknown>) => {
    const res = await api.get('/clients', { params });
    return res.data;
  },
  getById: async (id: number) => {
    const res = await api.get(`/clients/${id}`);
    return res.data;
  }
};

export const reportService = {
  dashboard: async () => {
    const res = await api.get('/reports/dashboard');
    return res.data as DashboardData;
  },
  ventas: async (params?: Record<string, unknown>) => {
    const res = await api.get('/reports/ventas', { params });
    return res.data;
  },
  ventasPorCategoria: async () => {
    const res = await api.get('/reports/ventas/categoria');
    return res.data;
  },
  ventasPorMarca: async () => {
    const res = await api.get('/reports/ventas/marca');
    return res.data;
  },
  inventario: async () => {
    const res = await api.get('/reports/inventario');
    return res.data;
  },
  masVendidos: async (params?: Record<string, unknown>) => {
    const res = await api.get('/reports/mas-vendidos', { params });
    return res.data;
  },
  pedidos: async (params?: Record<string, unknown>) => {
    const res = await api.get('/reports/pedidos', { params });
    return res.data;
  },
  topClients: async () => {
    const res = await api.get('/reports/clientes-top');
    return res.data;
  }
};

export const notificationService = {
  getAll: async () => {
    const res = await api.get('/notifications');
    return res.data;
  },
  getUnread: async () => {
    const res = await api.get('/notifications/no-leidas');
    return res.data;
  },
  markAsRead: async (id: number) => {
    const res = await api.patch(`/notifications/${id}/leer`);
    return res.data;
  },
  markAllAsRead: async () => {
    const res = await api.patch('/notifications/leer-todas');
    return res.data;
  }
};

export const auditService = {
  getAll: async (params?: Record<string, unknown>) => {
    const res = await api.get('/audit', { params });
    return res.data;
  },
  getModulos: async () => {
    const res = await api.get('/audit/modulos');
    return res.data as string[];
  }
};

export const userService = {
  getAll: async () => {
    const res = await api.get('/users');
    return res.data;
  },
  getRoles: async () => {
    const res = await api.get('/users/roles');
    return res.data;
  },
  create: async (data: Partial<User>) => {
    const res = await api.post('/users', data);
    return res.data;
  },
  update: async (id: number, data: Partial<User>) => {
    const res = await api.put(`/users/${id}`, data);
    return res.data;
  },
  toggleActive: async (id: number) => {
    const res = await api.patch(`/users/${id}/activo`);
    return res.data;
  }
};

export const configService = {
  getPublic: async () => {
    const res = await api.get('/config/public');
    return res.data;
  },
  getAll: async () => {
    const res = await api.get('/config');
    return res.data;
  },
  update: async (data: Record<string, string>) => {
    const res = await api.put('/config', data);
    return res.data;
  }
};