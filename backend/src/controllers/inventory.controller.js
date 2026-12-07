const { InventoryMovement, ProductVariant, Product, User, Notification } = require('../models');
const { Op } = require('sequelize');
const { logAudit } = require('../utils/auditLogger');

exports.getStock = async (req, res) => {
  try {
    const { categoriaId, marcaId, estado } = req.query;
    const where = {};

    if (categoriaId) where.categoriaId = categoriaId;
    if (marcaId) where.marcaId = marcaId;

    const products = await Product.findAll({
      where,
      include: [
        { association: 'variantes' },
        { association: 'categoria' },
        { association: 'marca' }
      ],
      attributes: ['id', 'sku', 'nombre', 'modelo', 'stockMinimo']
    });

    let result = products.map(p => {
      const totalStock = (p.variantes || []).reduce((acc, v) => acc + (v.stock || 0), 0);
      let estadoStock = 'disponible';
      if (totalStock === 0) estadoStock = 'agotado';
      else if (totalStock <= p.stockMinimo) estadoStock = 'stock_bajo';
      return { ...p.toJSON(), totalStock, estadoStock };
    });

    if (estado) result = result.filter(p => p.estadoStock === estado);

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.registerMovement = async (req, res) => {
  try {
    const { varianteId, tipo, cantidad, motivo } = req.body;

    const variant = await ProductVariant.findByPk(varianteId);
    if (!variant) return res.status(404).json({ error: 'Variante no encontrada.' });

    if (tipo === 'entrada') {
      variant.stock += cantidad;
    } else if (tipo === 'salida') {
      if (variant.stock < cantidad) {
        return res.status(400).json({ error: 'Stock insuficiente para la salida.' });
      }
      variant.stock -= cantidad;
    } else if (tipo === 'ajuste') {
      variant.stock = cantidad;
    } else {
      return res.status(400).json({ error: 'Tipo de movimiento inválido.' });
    }

    await variant.save();

    const movement = await InventoryMovement.create({
      varianteId,
      tipo,
      cantidad,
      motivo,
      usuarioId: req.user.id
    });

    const product = await Product.findByPk(variant.productoId);
    if (variant.stock === 0) {
      await Notification.create({
        titulo: 'Producto agotado',
        mensaje: `El producto ${product.nombre} (${variant.talla}/${variant.color}) está agotado.`,
        tipo: 'agotado'
      });
    } else if (variant.stock <= product.stockMinimo) {
      await Notification.create({
        titulo: 'Stock bajo',
        mensaje: `El producto ${product.nombre} (${variant.talla}/${variant.color}) tiene stock bajo: ${variant.stock} unidades.`,
        tipo: 'stock_bajo'
      });
    }

    await logAudit(req, 'inventario', tipo, `Variante ${varianteId}`, { cantidad, motivo });

    res.status(201).json({ movement, variante: variant });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.getMovements = async (req, res) => {
  try {
    const { desde, hasta, tipo, usuarioId } = req.query;
    const where = {};

    if (desde && hasta) {
      where.fecha = { [Op.between]: [new Date(desde), new Date(hasta)] };
    }
    if (tipo) where.tipo = tipo;
    if (usuarioId) where.usuarioId = usuarioId;

    const movements = await InventoryMovement.findAll({
      where,
      include: [
        { association: 'variante', include: [{ association: 'producto' }] },
        { association: 'usuario', attributes: ['id', 'nombre', 'apellido', 'email'] }
      ],
      order: [['fecha', 'DESC']]
    });
    res.json(movements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.alertsLowStock = async (req, res) => {
  try {
    const products = await Product.findAll({
      include: [{ association: 'variantes' }]
    });

    const lowStock = [];

    for (const p of products) {
      for (const v of p.variantes) {
        if (v.stock === 0) {
          lowStock.push({
            id: p.id,
            sku: p.sku,
            nombre: p.nombre,
            talla: v.talla,
            color: v.color,
            stock: v.stock,
            estado: 'agotado'
          });
        } else if (v.stock <= p.stockMinimo) {
          lowStock.push({
            id: p.id,
            sku: p.sku,
            nombre: p.nombre,
            talla: v.talla,
            color: v.color,
            stock: v.stock,
            stockMinimo: p.stockMinimo,
            estado: 'stock_bajo'
          });
        }
      }
    }

    res.json(lowStock);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};