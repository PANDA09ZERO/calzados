const { Order, OrderItem, User, Product, ProductVariant, Notification } = require('../models');
const { Op } = require('sequelize');
const { logAudit } = require('../utils/auditLogger');

const orderInclude = [
  { association: 'cliente', attributes: ['id', 'nombre', 'apellido', 'email', 'telefono'] },
  { association: 'vendedor', attributes: ['id', 'nombre', 'apellido', 'email'] },
  {
    association: 'items',
    include: [
      { association: 'producto', attributes: ['id', 'sku', 'nombre', 'modelo', 'precio'] },
      { association: 'variante', attributes: ['id', 'talla', 'color', 'stock'] }
    ]
  }
];

const generateOrderCode = async () => {
  const count = await Order.count();
  const fecha = new Date();
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  return `PED-${anio}${mes}-${String(count + 1).padStart(4, '0')}`;
};

exports.getAll = async (req, res) => {
  try {
    const { estado, desde, hasta, busqueda, pagina = 1, limite = 20 } = req.query;
    const where = {};

    if (estado) where.estado = estado;
    if (desde && hasta) {
      where.fecha = { [Op.between]: [new Date(desde), new Date(hasta)] };
    }
    if (busqueda) {
      where[Op.or] = [
        { codigo: { [Op.like]: `%${busqueda}%` } },
        { '$cliente.nombre$': { [Op.like]: `%${busqueda}%` } },
        { '$cliente.apellido$': { [Op.like]: `%${busqueda}%` } }
      ];
    }

    const offset = (pagina - 1) * limite;
    const { rows, count } = await Order.findAndCountAll({
      where,
      include: orderInclude,
      distinct: true,
      limit: parseInt(limite),
      offset,
      order: [['fecha', 'DESC']]
    });

    res.json({ total: count, pagina: parseInt(pagina), paginas: Math.ceil(count / limite), pedidos: rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, { include: orderInclude });
    if (!order) return res.status(404).json({ error: 'Pedido no encontrado.' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { clienteId: req.user.id },
      include: orderInclude,
      order: [['fecha', 'DESC']]
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.create = async (req, res) => {
  const sequelize = require('../config/database');
  const t = await sequelize.transaction();
  try {
    const { items, observaciones, whatsappConfirmado } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ error: 'El pedido debe contener al menos un producto.' });
    }

    let subtotal = 0;
    let descuento = 0;
    const validatedItems = [];

    for (const item of items) {
      const variant = await ProductVariant.findByPk(item.varianteId, {
        include: [{ association: 'producto' }]
      });

      if (!variant) {
        throw new Error(`Variante ${item.varianteId} no encontrada.`);
      }

      if (variant.stock < item.cantidad) {
        return res.status(400).json({
          error: `Stock insuficiente para ${variant.producto.nombre} (${variant.talla}/${variant.color}). Disponible: ${variant.stock}.`
        });
      }

      const precio = parseFloat(variant.producto.precio);
      const precioPromo = variant.producto.precioPromocional
        ? parseFloat(variant.producto.precioPromocional)
        : null;
      const precioFinal = precioPromo && precioPromo < precio ? precioPromo : precio;

      const itemSubtotal = precioFinal * item.cantidad;
      const itemDescuento = (precio - precioFinal) * item.cantidad;
      subtotal += itemSubtotal;
      descuento += itemDescuento;

      validatedItems.push({
        varianteId: variant.id,
        productoId: variant.productoId,
        cantidad: item.cantidad,
        precioUnitario: precioFinal,
        descuentoUnitario: Math.max(0, precio - precioFinal),
        subtotal: itemSubtotal
      });
    }

    const total = subtotal;

    const order = await Order.create({
      codigo: await generateOrderCode(),
      clienteId: req.user.id,
      vendedorId: req.user.rol?.nombre === 'cliente' ? null : req.user.id,
      subtotal: subtotal + descuento,
      descuento,
      total,
      observaciones,
      whatsappConfirmado: whatsappConfirmado || false
    }, { transaction: t });

    for (const item of validatedItems) {
      await OrderItem.create({ ...item, pedidoId: order.id }, { transaction: t });
      const variant = await ProductVariant.findByPk(item.varianteId, { transaction: t });
      variant.stock -= item.cantidad;
      await variant.save({ transaction: t });
    }

    await Notification.create({
      titulo: 'Nuevo pedido',
      mensaje: `Se registró el pedido ${order.codigo} por S/ ${total}.`,
      tipo: 'nuevo_pedido'
    }, { transaction: t });

    await t.commit();
    await logAudit(req, 'pedidos', 'crear', `Pedido ${order.codigo}`, { total });

    const fullOrder = await Order.findByPk(order.id, { include: orderInclude });
    res.status(201).json(fullOrder);
  } catch (error) {
    await t.rollback();
    res.status(400).json({ error: error.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { estado } = req.body;
    const validStates = ['pendiente', 'confirmado', 'preparando', 'listo_entrega', 'entregado', 'cancelado'];

    if (!validStates.includes(estado)) {
      return res.status(400).json({ error: 'Estado inválido.' });
    }

    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ error: 'Pedido no encontrado.' });

    await order.update({ estado });
    await logAudit(req, 'pedidos', 'cambiar_estado', `Pedido ${order.codigo} → ${estado}`);

    res.json({ mensaje: `Pedido actualizado a "${estado}".`, pedido: order });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.updateObservations = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ error: 'Pedido no encontrado.' });

    await order.update({ observaciones: req.body.observaciones });
    await logAudit(req, 'pedidos', 'actualizar_observaciones', `Pedido ${order.codigo}`);
    res.json(order);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.cancel = async (req, res) => {
  const sequelize = require('../config/database');
  const t = await sequelize.transaction();
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [{ association: 'items' }]
    });
    if (!order) return res.status(404).json({ error: 'Pedido no encontrado.' });

    if (order.estado === 'cancelado') {
      return res.status(400).json({ error: 'El pedido ya está cancelado.' });
    }

    await order.update({ estado: 'cancelado' }, { transaction: t });

    for (const item of order.items) {
      const variant = await ProductVariant.findByPk(item.varianteId, { transaction: t });
      variant.stock += item.cantidad;
      await variant.save({ transaction: t });
    }

    await t.commit();
    await logAudit(req, 'pedidos', 'cancelar', `Pedido ${order.codigo}`);
    res.json({ mensaje: 'Pedido cancelado, stock restaurado.' });
  } catch (error) {
    await t.rollback();
    res.status(400).json({ error: error.message });
  }
};

exports.generateWhatsAppLink = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, { include: orderInclude });
    if (!order) return res.status(404).json({ error: 'Pedido no encontrado.' });

    const itemsText = order.items.map(item =>
      `- ${item.producto.nombre} (${item.variante.talla}/${item.variante.color}): ${item.cantidad} x S/ ${item.precioUnitario}`
    ).join('\n');

    const msg = `¡Hola! Quiero confirmar mi pedido ${order.codigo}.%0A%0A${encodeURIComponent(itemsText)}%0A%0ATotal: S/ ${order.total}`;
    const whatsappNumber = process.env.WHATSAPP_NUMBER || '51987654321';
    const link = `https://wa.me/${whatsappNumber}?text=${msg}`;

    res.json({ link });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};