const { Order, OrderItem, Product, Category, Brand, User, Promotion } = require('../models');
const { Op, fn, col, literal } = require('sequelize');
const sequelize = require('../config/database');

exports.dashboard = async (req, res) => {
  try {
    const hoy = new Date();
    const inicioDia = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

    const [productStats] = await sequelize.query(`
      SELECT
        COUNT(*) AS total_productos,
        SUM(CASE WHEN stock > 0 THEN 1 ELSE 0 END) AS disponibles,
        SUM(CASE WHEN stock = 0 THEN 1 ELSE 0 END) AS agotados,
        SUM(CASE WHEN stock > 0 AND stock <= stock_minimo THEN 1 ELSE 0 END) AS stock_bajo
      FROM (
        SELECT p.id, p.stock_minimo, COALESCE(SUM(pv.stock), 0) AS stock
        FROM productos p
        LEFT JOIN producto_variantes pv ON pv.producto_id = p.id
        GROUP BY p.id, p.stock_minimo
      ) AS prod_summary
    `);

    const [orderStats] = await sequelize.query(`
      SELECT
        COUNT(*) AS total_pedidos,
        SUM(CASE WHEN estado = 'pendiente' THEN 1 ELSE 0 END) AS pendientes,
        SUM(CASE WHEN estado = 'confirmado' THEN 1 ELSE 0 END) AS confirmados,
        SUM(CASE WHEN estado = 'preparando' THEN 1 ELSE 0 END) AS preparados,
        SUM(CASE WHEN estado = 'entregado' THEN 1 ELSE 0 END) AS entregados,
        SUM(CASE WHEN estado = 'cancelado' THEN 1 ELSE 0 END) AS cancelados
      FROM pedidos
    `);

    const [ventasHoy] = await sequelize.query(`
      SELECT COALESCE(SUM(total), 0) AS ventas FROM pedidos
      WHERE fecha >= :inicioDia AND estado != 'cancelado'
    `, { replacements: { inicioDia } });

    const [ventasMes] = await sequelize.query(`
      SELECT COALESCE(SUM(total), 0) AS ventas FROM pedidos
      WHERE fecha >= :inicioMes AND estado != 'cancelado'
    `, { replacements: { inicioMes } });

    const masVendidos = await sequelize.query(`
      SELECT p.id, p.nombre, p.sku, SUM(oi.cantidad) AS total_vendido, SUM(oi.subtotal) AS ingreso
      FROM pedido_items oi
      JOIN productos p ON p.id = oi.producto_id
      JOIN pedidos o ON o.id = oi.pedido_id
      WHERE o.estado != 'cancelado'
      GROUP BY p.id, p.nombre, p.sku
      ORDER BY total_vendido DESC
      LIMIT 10
    `, { type: sequelize.QueryTypes.SELECT });

    const promocionesActivas = await Promotion.findAll({
      where: {
        activo: true,
        fechaInicio: { [Op.lte]: new Date() },
        fechaFin: { [Op.gte]: new Date() }
      }
    });

    const ventas7dias = await sequelize.query(`
      SELECT DATE(fecha) AS fecha, COALESCE(SUM(total), 0) AS ventas
      FROM pedidos
      WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) AND estado != 'cancelado'
      GROUP BY DATE(fecha)
      ORDER BY fecha ASC
    `, { type: sequelize.QueryTypes.SELECT });

    res.json({
      productos: productStats[0] || {},
      pedidos: orderStats[0] || {},
      ventasHoy: ventasHoy[0]?.ventas || 0,
      ventasMes: ventasMes[0]?.ventas || 0,
      masVendidos,
      promocionesActivas,
      ventas7dias
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.salesReport = async (req, res) => {
  try {
    const { desde, hasta } = req.query;
    const where = { estado: { [Op.ne]: 'cancelado' } };

    if (desde && hasta) {
      where.fecha = { [Op.between]: [new Date(desde), new Date(hasta)] };
    }

    const orders = await Order.findAll({ where });
    const totalVentas = orders.reduce((acc, o) => acc + parseFloat(o.total), 0);
    const totalPedidos = orders.length;
    const ticketPromedio = totalPedidos ? totalVentas / totalPedidos : 0;

    res.json({ totalVentas, totalPedidos, ticketPromedio, pedidos: orders });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.salesByCategory = async (req, res) => {
  try {
    const result = await sequelize.query(`
      SELECT c.nombre AS categoria, SUM(oi.subtotal) AS total, COUNT(DISTINCT o.id) AS pedidos
      FROM pedido_items oi
      JOIN pedidos o ON o.id = oi.pedido_id
      JOIN productos p ON p.id = oi.producto_id
      JOIN categorias c ON c.id = p.categoria_id
      WHERE o.estado != 'cancelado'
      GROUP BY c.nombre
      ORDER BY total DESC
    `, { type: sequelize.QueryTypes.SELECT });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.salesByBrand = async (req, res) => {
  try {
    const result = await sequelize.query(`
      SELECT m.nombre AS marca, SUM(oi.subtotal) AS total, COUNT(DISTINCT o.id) AS pedidos
      FROM pedido_items oi
      JOIN pedidos o ON o.id = oi.pedido_id
      JOIN productos p ON p.id = oi.producto_id
      JOIN marcas m ON m.id = p.marca_id
      WHERE o.estado != 'cancelado'
      GROUP BY m.nombre
      ORDER BY total DESC
    `, { type: sequelize.QueryTypes.SELECT });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.inventoryReport = async (req, res) => {
  try {
    const result = await sequelize.query(`
      SELECT p.id, p.sku, p.nombre, p.modelo, c.nombre AS categoria, m.nombre AS marca,
             COALESCE(SUM(pv.stock), 0) AS stock_total,
             p.stock_minimo,
             CASE
               WHEN COALESCE(SUM(pv.stock), 0) = 0 THEN 'agotado'
               WHEN COALESCE(SUM(pv.stock), 0) <= p.stock_minimo THEN 'stock_bajo'
               ELSE 'disponible'
             END AS estado
      FROM productos p
      LEFT JOIN producto_variantes pv ON pv.producto_id = p.id
      LEFT JOIN categorias c ON c.id = p.categoria_id
      LEFT JOIN marcas m ON m.id = p.marca_id
      GROUP BY p.id, p.sku, p.nombre, p.modelo, c.nombre, m.nombre, p.stock_minimo
      ORDER BY estado, p.nombre
    `, { type: sequelize.QueryTypes.SELECT });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.bestSellers = async (req, res) => {
  try {
    const { limite = 10, mes } = req.query;
    let where = '';
    if (mes) {
      where = `AND MONTH(o.fecha) = ${parseInt(mes)}`;
    }

    const result = await sequelize.query(`
      SELECT p.id, p.sku, p.nombre, m.nombre AS marca,
             SUM(oi.cantidad) AS unidades_vendidas, SUM(oi.subtotal) AS ingreso
      FROM pedido_items oi
      JOIN pedidos o ON o.id = oi.pedido_id
      JOIN productos p ON p.id = oi.producto_id
      JOIN marcas m ON m.id = p.marca_id
      WHERE o.estado != 'cancelado' ${where}
      GROUP BY p.id, p.sku, p.nombre, m.nombre
      ORDER BY unidades_vendidas DESC
      LIMIT ${parseInt(limite)}
    `, { type: sequelize.QueryTypes.SELECT });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.ordersReport = async (req, res) => {
  try {
    const { desde, hasta } = req.query;
    const where = {};

    if (desde && hasta) {
      where.fecha = { [Op.between]: [new Date(desde), new Date(hasta)] };
    }

    const orders = await Order.findAll({
      where,
      include: [
        { association: 'cliente', attributes: ['id', 'nombre', 'apellido', 'email'] },
        { association: 'items' }
      ],
      order: [['fecha', 'DESC']]
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.promotionsUsed = async (req, res) => {
  try {
    const promotions = await Promotion.findAll();
    const result = promotions.map(p => ({
      id: p.id,
      nombre: p.nombre,
      usosActuales: p.usosActuales,
      maxUsos: p.maxUsos,
      estado: p.activo ? 'activa' : 'inactiva'
    }));
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.topClients = async (req, res) => {
  try {
    const [rows] = await sequelize.query(`
      SELECT u.id, u.nombre, u.apellido, u.email,
             COUNT(o.id) AS total_pedidos,
             COALESCE(SUM(CASE WHEN o.estado != 'cancelado' THEN o.total ELSE 0 END), 0) AS total_gastado
      FROM usuarios u
      LEFT JOIN pedidos o ON o.cliente_id = u.id
      GROUP BY u.id, u.nombre, u.apellido, u.email
      HAVING total_pedidos > 0
      ORDER BY total_gastado DESC
      LIMIT 10
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.exportReport = async (req, res) => {
  try {
    const { tipo, desde, hasta } = req.query;

    let data;
    if (tipo === 'ventas') {
      const r = await this.salesReport(req, { json: (d) => { data = d; } });
      data = data || { error: 'Sin datos' };
    } else if (tipo === 'inventario') {
      const r = await this.inventoryReport(req, { json: (d) => { data = d; } });
    } else {
      return res.status(400).json({ error: 'Tipo de reporte no válido.' });
    }

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=reporte_${tipo}_${Date.now()}.json`);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};