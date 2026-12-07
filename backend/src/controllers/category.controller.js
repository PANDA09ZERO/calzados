const { Category, Product } = require('../models');
const { logAudit } = require('../utils/auditLogger');

exports.getAll = async (req, res) => {
  try {
    const categories = await Category.findAll({
      include: [{
        model: Product,
        as: 'Productos',
        attributes: ['id'],
        required: false
      }]
    });
    const result = categories.map(c => {
      const data = c.toJSON();
      return { ...data, totalProductos: data.Productos?.length || 0, Productos: undefined };
    });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return res.status(404).json({ error: 'Categoría no encontrada.' });
    res.json(category);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const category = await Category.create(req.body);
    await logAudit(req, 'categorias', 'crear', `Categoría ${category.nombre}`);
    res.status(201).json(category);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return res.status(404).json({ error: 'Categoría no encontrada.' });
    await category.update(req.body);
    await logAudit(req, 'categorias', 'actualizar', `Categoría ${category.nombre}`);
    res.json(category);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.toggleActive = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return res.status(404).json({ error: 'Categoría no encontrada.' });
    await category.update({ activo: !category.activo });
    res.json({ mensaje: `Categoría ${category.activo ? 'desactivada' : 'activada'}.` });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};