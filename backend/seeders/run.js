const bcrypt = require('bcryptjs');
const sequelize = require('../src/config/database');
const { Role, User, Category, Brand, Product, ProductVariant, ProductImage, SystemConfig } = require('../src/models');

const run = async () => {
  try {
    await sequelize.authenticate();
    console.log('Conectado a la base de datos. Sincronizando modelos...');
    await sequelize.sync({ alter: true });

    console.log('Creando roles...');
    const roles = await Promise.all([
      Role.findOrCreate({ where: { nombre: 'administrador' }, defaults: { descripcion: 'Acceso completo al sistema' } }),
      Role.findOrCreate({ where: { nombre: 'vendedor' }, defaults: { descripcion: 'Gestión y seguimiento de pedidos y ventas' } }),
      Role.findOrCreate({ where: { nombre: 'almacenero' }, defaults: { descripcion: 'Gestión de inventario y movimientos de stock' } }),
      Role.findOrCreate({ where: { nombre: 'cliente' }, defaults: { descripcion: 'Consulta de productos, carrito y pedidos' } })
    ]);

    const adminRole = roles[0][0];
    const vendedorRole = roles[1][0];
    const almaceneroRole = roles[2][0];
    const clienteRole = roles[3][0];

    console.log('Creando usuarios...');
    await User.findOrCreate({
      where: { email: 'admin@calzados.com' },
      defaults: {
        nombre: 'Administrador',
        apellido: 'Principal',
        email: 'admin@calzados.com',
        password: 'admin123',
        telefono: '987654321',
        rolId: adminRole.id
      }
    });

    await User.findOrCreate({
      where: { email: 'vendedor@calzados.com' },
      defaults: {
        nombre: 'Vendedor',
        apellido: 'Tienda',
        email: 'vendedor@calzados.com',
        password: 'vendedor123',
        telefono: '987654322',
        rolId: vendedorRole.id
      }
    });

    await User.findOrCreate({
      where: { email: 'almacen@calzados.com' },
      defaults: {
        nombre: 'Almacenero',
        apellido: 'Principal',
        email: 'almacen@calzados.com',
        password: 'almacen123',
        telefono: '987654323',
        rolId: almaceneroRole.id
      }
    });

    await User.findOrCreate({
      where: { email: 'cliente@calzados.com' },
      defaults: {
        nombre: 'Cliente',
        apellido: 'Demo',
        email: 'cliente@calzados.com',
        password: 'cliente123',
        telefono: '987654324',
        rolId: clienteRole.id
      }
    });

    console.log('Creando categorías...');
    const catHombre = (await Category.findOrCreate({ where: { nombre: 'Hombre' }, defaults: { descripcion: 'Calzado para caballeros' } }))[0];
    const catMujer = (await Category.findOrCreate({ where: { nombre: 'Mujer' }, defaults: { descripcion: 'Calzado para damas' } }))[0];
    const catNiños = (await Category.findOrCreate({ where: { nombre: 'Niños' }, defaults: { descripcion: 'Calzado para niños y niñas' } }))[0];
    const catDeportivo = (await Category.findOrCreate({ where: { nombre: 'Deportivo' }, defaults: { descripcion: 'Calzado deportivo' } }))[0];
    const catCasual = (await Category.findOrCreate({ where: { nombre: 'Casual' }, defaults: { descripcion: 'Calzado casual para uso diario' } }))[0];

    console.log('Creando marcas...');
    const marcas = await Promise.all([
      Brand.findOrCreate({ where: { nombre: 'Adidas' }, defaults: { descripcion: 'Calzado deportivo Adidas' } }),
      Brand.findOrCreate({ where: { nombre: 'Nike' }, defaults: { descripcion: 'Calzado deportivo Nike' } }),
      Brand.findOrCreate({ where: { nombre: 'Puma' }, defaults: { descripcion: 'Calzado deportivo Puma' } }),
      Brand.findOrCreate({ where: { nombre: 'Bambas' }, defaults: { descripcion: 'Calzado casual Bambas' } }),
      Brand.findOrCreate({ where: { nombre: 'Vizzano' }, defaults: { descripcion: 'Calzado de moda Vizzano' } })
    ]);
    const [mAdidas, mNike, mPuma, mBambas, mVizzano] = marcas.map(m => m[0]);

    console.log('Creando productos...');
    const productosData = [
      {
        data: {
          sku: 'ADI-SUPERSTAR-001', nombre: 'Superstar Blanco', modelo: 'Superstar',
          descripcion: 'Clásica zapatilla Superstar con forro de cuero y suela de goma.', precio: 345.00,
          categoriaId: catDeportivo.id, marcaId: mAdidas.id, esNuevo: true, esDestacado: true, esMasVendido: true
        },
        variantes: [
          { talla: '38', color: 'Blanco', stock: 5 },
          { talla: '40', color: 'Blanco', stock: 8 },
          { talla: '42', color: 'Blanco', stock: 3 }
        ]
      },
      {
        data: {
          sku: 'NIK-AIR-002', nombre: 'Air Max Excee', modelo: 'Air Max',
          descripcion: 'Zapatilla Air Max con amortiguación de espuma y diseño urbano.', precio: 420.00,
          categoriaId: catDeportivo.id, marcaId: mNike.id, esDestacado: true
        },
        variantes: [
          { talla: '39', color: 'Negro', stock: 4 },
          { talla: '41', color: 'Negro', stock: 6 },
          { talla: '43', color: 'Negro', stock: 2 }
        ]
      },
      {
        data: {
          sku: 'PUM-SUE-003', nombre: 'Suède Classic XXI', modelo: 'Suède',
          descripcion: 'Zapatilla casual Suède con parte superior de ante.', precio: 289.00,
          categoriaId: catCasual.id, marcaId: mPuma.id, esNuevo: true
        },
        variantes: [
          { talla: '38', color: 'Navy', stock: 3 },
          { talla: '40', color: 'Navy', stock: 7 },
          { talla: '42', color: 'Navy', stock: 5 }
        ]
      },
      {
        data: {
          sku: 'BAM-BOT-004', nombre: 'Botín Chelsea Clásico', modelo: 'Chelsea',
          descripcion: 'Botín de vestir estilo Chelsea con elástico lateral.', precio: 289.00,
          categoriaId: catHombre.id, marcaId: mBambas.id, esMasVendido: true
        },
        variantes: [
          { talla: '40', color: 'Café', stock: 6 },
          { talla: '42', color: 'Café', stock: 8 },
          { talla: '44', color: 'Negro', stock: 4 }
        ]
      },
      {
        data: {
          sku: 'VIZ-SAN-005', nombre: 'Sandalias Verano Elegante', modelo: 'Verano',
          descripcion: 'Sandalias de verano con correas ajustables y plantilla cómoda.', precio: 159.00,
          categoriaId: catMujer.id, marcaId: mVizzano.id, esOferta: true
        },
        variantes: [
          { talla: '36', color: 'Dorado', stock: 10 },
          { talla: '38', color: 'Dorado', stock: 12 }
        ]
      },
      {
        data: {
          sku: 'BAM-MOC-006', nombre: 'Mocasín Clásico', modelo: 'Mocasín',
          descripcion: 'Mocasín clásico de cuero, ideal para uso diario.', precio: 219.00,
          categoriaId: catCasual.id, marcaId: mBambas.id
        },
        variantes: [
          { talla: '39', color: 'Marrón', stock: 0 },
          { talla: '41', color: 'Marrón', stock: 4 }
        ]
      },
      {
        data: {
          sku: 'NIK-RUN-007', nombre: 'Revolution 7 Running', modelo: 'Revolution',
          descripcion: 'Zapatilla de running con espuma suave y malla transpirable.', precio: 380.00,
          categoriaId: catDeportivo.id, marcaId: mNike.id, esDestacado: true, esMasVendido: true
        },
        variantes: [
          { talla: '39', color: 'Gris', stock: 6 },
          { talla: '41', color: 'Gris', stock: 9 },
          { talla: '43', color: 'Gris', stock: 5 }
        ]
      },
      {
        data: {
          sku: 'ADI-ULTRA-008', nombre: 'Ultraboost 22', modelo: 'Ultraboost',
          descripcion: 'Zapatilla con amortiguación Boost premium y construcción Primeknit.', precio: 550.00,
          categoriaId: catDeportivo.id, marcaId: mAdidas.id, esNuevo: true
        },
        variantes: [
          { talla: '40', color: 'Negro', stock: 2 },
          { talla: '42', color: 'Negro', stock: 3 }
        ]
      },
      {
        data: {
          sku: 'BAM-ZAP-009', nombre: 'Zapato Oxford Premium', modelo: 'Oxford',
          descripcion: 'Zapato formal Oxford con acabado brillante.', precio: 399.00,
          categoriaId: catHombre.id, marcaId: mBambas.id
        },
        variantes: [
          { talla: '41', color: 'Negro', stock: 7 },
          { talla: '42', color: 'Negro', stock: 5 },
          { talla: '43', color: 'Negro', stock: 3 }
        ]
      },
      {
        data: {
          sku: 'VIZ-TAC-010', nombre: 'Tacones Noche Gala', modelo: 'Tacón Gala',
          descripcion: 'Tacones elegantes para ocasiones especiales.', precio: 179.00,
          categoriaId: catMujer.id, marcaId: mVizzano.id, esOferta: true
        },
        variantes: [
          { talla: '36', color: 'Rojo', stock: 8 },
          { talla: '37', color: 'Rojo', stock: 6 }
        ]
      }
    ];

    for (const prod of productosData) {
      const [product, created] = await Product.findOrCreate({
        where: { sku: prod.data.sku },
        defaults: prod.data
      });
      if (created) {
        for (const v of prod.variantes) {
          await ProductVariant.create({ ...v, productoId: product.id });
        }
      }
    }

    console.log('Creando configuración inicial...');
    const configs = [
      { clave: 'tienda_nombre', valor: 'Tienda de Calzado', descripcion: 'Nombre de la tienda' },
      { clave: 'whatsapp_numero', valor: '51987654321', descripcion: 'Número de WhatsApp para pedidos' },
      { clave: 'direccion', valor: 'Av. Primavera 450, Lima', descripcion: 'Dirección de la tienda' },
      { clave: 'horarios', valor: 'Lun - Sáb: 10am - 8pm', descripcion: 'Horarios de atención' },
      { clave: 'moneda', valor: 'S/', descripcion: 'Símbolo de moneda' },
      { clave: 'redes_facebook', valor: '#', descripcion: 'URL de Facebook' },
      { clave: 'redes_instagram', valor: '#', descripcion: 'URL de Instagram' },
      { clave: 'redes_tiktok', valor: '#', descripcion: 'URL de TikTok' },
      { clave: 'metodos_entrega', valor: 'Recojo en tienda, Delivery', descripcion: 'Métodos de entrega disponibles' },
      { clave: 'mensaje_whatsapp_pedido', valor: 'Hola {tienda}, quiero ordenar mi pedido {pedido}. Total: {total}', descripcion: 'Mensaje automático para pedidos por WhatsApp' }
    ];

    for (const config of configs) {
      await SystemConfig.findOrCreate({ where: { clave: config.clave }, defaults: config });
    }

    console.log('Seeder completado exitosamente.');
    console.log('Usuarios de prueba:');
    console.log('  Admin:    admin@calzados.com / admin123');
    console.log('  Vendedor: vendedor@calzados.com / vendedor123');
    console.log('  Almacen:  almacen@calzados.com / almacen123');
    console.log('  Cliente:  cliente@calzados.com / cliente123');
  } catch (error) {
    console.error('Error en el seeder:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
};

run();