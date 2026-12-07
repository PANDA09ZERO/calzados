const { Brand, Product } = require('../models');
const { logAudit } = require('../utils/auditLogger');

exports.getAll = async (req, res) => {
  try {
    const brands = await Brand.findAll({
      include: [{
        model: Product,
        as: 'Productos',
        attributes: ['id'],
        required: false
      }]
    });
    const result = brands.map(b => {
      const data = b.toJSON();
      return { ...data, totalProductos: data.Productos?.length || 0, Productos: undefined };
    });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const brand = await Brand.findByPk(req.params.id);
    if (!brand) return res.status(404).json({ error: 'Marca no encontrada.' });
    res.json(brand);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const brand = await Brand.create(req.body);
    await logAudit(req, 'marcas', 'crear', `Marca ${brand.nombre}`);
    res.status(201).json(brand);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const brand = await Brand.findByPk(req.params.id);
    if (!brand) return res.status(404).json({ error: 'Marca no encontrada.' });
    await brand.update(req.body);
    await logAudit(req, 'marcas', 'actualizar', `Marca ${brand.nombre}`);
    res.json(brand);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.toggleActive = async (req, res) => {
  try {
    const brand = await Brand.findByPk(req.params.id);
    if (!brand) return res.status(404).json({ error: 'Marca no encontrada.' });
    await brand.update({ activo: !brand.activo });
    res.json({ mensaje: `Marca ${brand.activo ? 'desactivada' : 'activada'}.` });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};