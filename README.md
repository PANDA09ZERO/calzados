# Sistema Web de Venta y Gestión de Calzados

Sistema completo de venta en línea y gestión administrativa para una tienda de calzados,
desarrollado con arquitectura **MVC** (Modelo-Vista-Controlador).

## Stack Tecnológico

| Componente | Tecnología |
|---|---|
| Frontend | React + TypeScript + Vite |
| Estilos | Tailwind CSS |
| Backend | Node.js + Express |
| Base de datos | MySQL (Sequelize ORM) |
| Autenticación | JWT + bcrypt |
| Pedidos | Enlace de WhatsApp |
| Control de versiones | Git |

## Estructura del Proyecto

```
calzados/
├── backend/                      # API REST (Backend)
│   ├── src/
│   │   ├── config/               # Configuración (base de datos)
│   │   ├── controllers/          # Controladores (lógica de negocio)
│   │   ├── middleware/           # Auth JWT, roles, validaciones
│   │   ├── models/               # Modelos Sequelize (tablas)
│   │   ├── routes/               # Rutas de la API
│   │   ├── services/             # Servicios de lógica
│   │   └── utils/                # Utilidades (auditoría, helpers)
│   ├── migrations/               # Scripts de migración DB
│   ├── seeders/                  # Datos iniciales
│   └── .env                      # Variables de entorno
│
├── frontend/                     # Tienda y panel admin (Frontend)
│   ├── src/
│   │   ├── components/           # Componentes reutilizables
│   │   │   ├── common/           # Navbar, Footer, etc.
│   │   │   ├── store/            # Card de productos, etc.
│   │   │   └── admin/            # Sidebar admin
│   │   ├── context/              # Contextos (Auth, Cart)
│   │   ├── hooks/                # Hooks personalizados
│   │   ├── pages/                # Vistas (store, auth, admin)
│   │   ├── services/             # Cliente API (axios)
│   │   ├── types/                # Tipos TypeScript
│   │   └── utils/                # Helpers
│   └── package.json
│
├── database/
│   └── schema.sql                # Script SQL completo
└── documentacion/                # Requerimientos técnicos
```

## Requisitos previos

- Node.js 18+
- MySQL 8+
- npm

## Configuración e instalación

### 1. Base de datos

```sql
-- Ejecutar el script de migración (crea la BD y todas las tablas)
mysql -u root -p < database/schema.sql
```

### 2. Backend

```bash
cd backend
npm install

# Editar .env con tus credenciales de MySQL
# DB_USER, DB_PASS, etc.

npm run migrate      # Opcional: crea la BD desde el script SQL
npm run seed         # Crea datos iniciales + usuarios de prueba
npm run dev          # Inicia en http://localhost:3001
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev          # Inicia en http://localhost:5173
```

## Usuarios de prueba

| Rol | Email | Contraseña |
|---|---|---|
| Administrador | admin@calzados.com | admin123 |
| Vendedor | vendedor@calzados.com | vendedor123 |
| Almacenero | almacen@calzados.com | almacen123 |
| Cliente | cliente@calzados.com | cliente123 |

## Módulos implementados

- **Tienda virtual**: catálogo con filtros, detalle de producto, carrito, pedidos por WhatsApp
- **Clientes**: registro, login, perfil, historial de pedidos
- **Dashboard**: KPIs de productos, ventas, pedidos, promociones activas, gráficos de ventas
- **Productos**: CRUD completo con variantes (talla/color/stock), imágenes, etiquetas (nuevo/destacado/oferta)
- **Inventario**: stock por variante, movimientos (entrada/salida/ajuste), alertas de stock bajo
- **Pedidos**: gestión de estados, cancelación con restauración de stock, WhatsApp
- **Promociones**: descuentos por porcentaje o monto fijo, códigos promocionales, vigencia
- **Usuarios y roles**: admin, vendedor, almacenero, cliente con permisos por ruta
- **Reportes**: ventas, inventario, productos más vendidos, clientes top, exportación JSON
- **Auditoría**: registro de acciones administrativas (usuario, módulo, fecha)
- **Notificaciones**: stock bajo, agotados, nuevos pedidos
- **Configuración**: datos de la tienda, WhatsApp, redes sociales, mensajes automáticos

## Seguridad

- Contraseñas con hash bcrypt
- Autenticación JWT con expiración
- Autorización por roles en todas las rutas
- Validación de entrada en formularios críticos
- Rate limiting en la API
- Headers de seguridad (Helmet)

## API REST principal

```
POST   /api/auth/login          → Inicia sesión
POST   /api/auth/register       → Registro de cliente
GET    /api/products            → Catálogo con filtros y paginación
GET    /api/products/:id        → Detalle de producto
POST   /api/orders              → Crear pedido (valida stock)
PATCH  /api/orders/:id/estado   → Cambiar estado del pedido
GET    /api/reports/dashboard   → KPIs del panel admin
POST   /api/inventory/movimientos → Registrar movimiento de stock
```