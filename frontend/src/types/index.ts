export interface Role {
  id: number;
  nombre: string;
  descripcion?: string;
}

export interface User {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  telefono?: string;
  direccion?: string;
  activo: boolean;
  rolId: number;
  rol?: Role;
  createdAt?: string;
}

export interface Category {
  id: number;
  nombre: string;
  descripcion?: string;
  activo: boolean;
  totalProductos?: number;
}

export interface Brand {
  id: number;
  nombre: string;
  descripcion?: string;
  activo: boolean;
  totalProductos?: number;
}

export interface ProductVariant {
  id: number;
  productoId: number;
  talla: string;
  color: string;
  stock: number;
  producto?: Product;
}

export interface ProductInput extends Omit<Partial<Product>, 'variantes'> {
  variantes?: { talla: string; color: string; stock: number }[];
}

export interface ProductImage {
  id: number;
  productoId: number;
  url: string;
  esPrincipal: boolean;
  orden: number;
}

export interface Promotion {
  id: number;
  nombre: string;
  descripcion?: string;
  tipoDescuento: 'porcentaje' | 'monto_fijo';
  valorDescuento: number;
  aplicaA: 'producto' | 'categoria' | 'toda_tienda';
  categoriaId?: number;
  fechaInicio: string;
  fechaFin: string;
  codigoPromocional?: string;
  maxUsos?: number;
  usosActuales: number;
  activo: boolean;
  productos?: (Product | number)[];
}

export interface Product {
  id: number;
  sku: string;
  nombre: string;
  modelo?: string;
  descripcion?: string;
  precio: number;
  precioPromocional?: number;
  categoriaId: number;
  marcaId: number;
  stockMinimo: number;
  esNuevo: boolean;
  esDestacado: boolean;
  esOferta: boolean;
  esMasVendido: boolean;
  activo: boolean;
  categoria?: Category;
  marca?: Brand;
  variantes?: ProductVariant[];
  imagenes?: ProductImage[];
  promociones?: Promotion[];
  totalStock?: number;
  imagenPrincipal?: string | null;
}

export interface OrderItem {
  id: number;
  pedidoId: number;
  varianteId: number;
  productoId: number;
  cantidad: number;
  precioUnitario: number;
  descuentoUnitario: number;
  subtotal: number;
  producto?: Product;
  variante?: ProductVariant;
}

export interface Order {
  id: number;
  codigo: string;
  clienteId: number;
  vendedorId?: number;
  subtotal: number;
  descuento: number;
  total: number;
  estado: 'pendiente' | 'confirmado' | 'preparando' | 'listo_entrega' | 'entregado' | 'cancelado';
  observaciones?: string;
  whatsappConfirmado: boolean;
  fecha: string;
  cliente?: User;
  vendedor?: User;
  items?: OrderItem[];
}

export interface InventoryMovement {
  id: number;
  varianteId: number;
  tipo: 'entrada' | 'salida' | 'ajuste';
  cantidad: number;
  motivo?: string;
  usuarioId: number;
  fecha: string;
  variante?: ProductVariant;
  usuario?: User;
}

export interface Notification {
  id: number;
  titulo: string;
  mensaje: string;
  tipo: 'stock_bajo' | 'agotado' | 'nuevo_pedido' | 'promocion_vencer' | 'general';
  leida: boolean;
  usuarioId?: number;
  fecha: string;
}

export interface AuditLog {
  id: number;
  usuarioId: number;
  accion: string;
  modulo: string;
  elementoAfectado?: string;
  detalles?: string;
  fecha: string;
  usuario?: User;
}

export interface DashboardData {
  productos: {
    total_productos: number;
    disponibles: number;
    agotados: number;
    stock_bajo: number;
  };
  pedidos: {
    total_pedidos: number;
    pendientes: number;
    confirmados: number;
    preparados: number;
    entregados: number;
    cancelados: number;
  };
  ventasHoy: number;
  ventasMes: number;
  masVendidos: {
    id: number;
    nombre: string;
    sku: string;
    total_vendido: number;
    ingreso: number;
  }[];
  promocionesActivas: Promotion[];
  ventas7dias: { fecha: string; ventas: number }[];
}

export interface CartItem {
  varianteId: number;
  productoId: number;
  nombre: string;
  talla: string;
  color: string;
  precio: number;
  precioPromocional?: number;
  cantidad: number;
  imagen?: string;
  stockDisponible: number;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}