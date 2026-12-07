const { Promotion, Product, Category } = require('../models');
const { Op } = require('sequelize');
const { logAudit } = require('../utils/auditLogger');

exports.getAll = async (req, res) => {
  try {
    const promotions = await Promotion.findAll({
      include: [{ association: 'productos' }],
      order: [['fechaInicio', 'DESC']]
    });
    res.json(promotions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getActive = async (req, res) => {
  try {
    const now = new Date();
    const promotions = await Promotion.findAll({
      where: {
        activo: true,
        fechaInicio: { [Op.lte]: now },
        fechaFin: { [Op.gte]: now }
      },
      include: [{ association: 'productos' }]
    });
    res.json(promotions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const promotion = await Promotion.findByPk(req.params.id, {
      include: [{ association: 'productos' }]
    });
    if (!promotion) return res.status(404).json({ error: 'Promoción no encontrada.' });
    res.json(promotion);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { productos, ...promotionData } = req.body;
    const promotion = await Promotion.create(promotionData);

    if (productos && productos.length) {
      const productIds = productos.map(id => parseInt(id));
      const products = await Product.findAll({ where: { id: { [Op.in]: productIds } } });
      await promotion.setProductos(products);
      await Product.update(
        { esOferta: true },
        { where: { id: { [Op.in]: productIds } } }
      );
    }

    await logAudit(req, 'promociones', 'crear', `Promoción ${promotion.nombre}`);
    res.status(201).json(promotion);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const promotion = await Promotion.findByPk(req.params.id);
    if (!promotion) return res.status(404).json({ error: 'Promoción no encontrada.' });

    const { productos, ...promotionData } = req.body;
    await promotion.update(promotionData);

    if (productos) {
      const productIds = productos.map(id => parseInt(id));
      const products = await Product.findAll({ where: { id: { [Op.in]: productIds } } });
      await promotion.setProductos(products);
    }

    await logAudit(req, 'promociones', 'actualizar', `Promoción ${promotion.nombre}`);
    res.json(promotion);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.toggleActive = async (req, res) => {
  try {
    const promotion = await Promotion.findByPk(req.params.id);
    if (!promotion) return res.status(404).json({ error: 'Promoción no encontrada.' });

    await promotion.update({ activo: !promotion.activo });
    await logAudit(req, 'promociones', promotion.activo ? 'desactivar' : 'activar', `Promoción ${promotion.nombre}`);
    res.json({ mensaje: `Promoción ${promotion.activo ? 'desactivada' : 'activada'}.` });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.validateCode = async (req, res) => {
  try {
    const { codigo } = req.body;
    const now = new Date();

    const promotion = await Promotion.findOne({
      where: {
        codigoPromocional: codigo,
        activo: true,
        fechaInicio: { [Op.lte]: now },
        fechaFin: { [Op.gte]: now }
      }
    });

    if (!promotion) {
      return res.status(404).json({ error: 'Código promocional inválido o vencido.' });
    }

    if (promotion.maxUsos && promotion.usosActuales >= promotion.maxUsos) {
      return res.status(400).json({ error: 'El código promocional agotó sus usos.' });
    }

    res.json({
      valido: true,
      promocion: {
        id: promotion.id,
        nombre: promotion.nombre,
        tipoDescuento: promotion.tipoDescuento,
        valorDescuento: promotion.valorDescuento
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};