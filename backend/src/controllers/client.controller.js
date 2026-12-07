const { User, Order, Role, OrderItem } = require('../models');
const { Op } = require('sequelize');

exports.getAll = async (req, res) => {
  try {
    const { busqueda, ordenado } = req.query;
    const clienteRole = await Role.findOne({ where: { nombre: 'cliente' } });

    if (!clienteRole) {
      return res.status(500).json({ error: 'Rol de cliente no encontrado.' });
    }

    const where = { rolId: clienteRole.id };
    if (busqueda) {
      where[Op.or] = [
        { nombre: { [Op.like]: `%${busqueda}%` } },
        { apellido: { [Op.like]: `%${busqueda}%` } },
        { email: { [Op.like]: `%${busqueda}%` } },
        { telefono: { [Op.like]: `%${busqueda}%` } }
      ];
    }

    const clients = await User.findAll({
      where,
      attributes: ['id', 'nombre', 'apellido', 'email', 'telefono', 'direccion', 'activo', 'createdAt'],
      include: [{
        model: Order,
        as: 'pedidos',
        attributes: ['id', 'total', 'estado', 'fecha']
      }]
    });

    let result = clients.map(c => {
      const data = c.toJSON();
      const compras = data.pedidos.filter(p => p.estado === 'entregado' || p.estado === 'confirmado').length;
      const totalGastado = data.pedidos
        .filter(p => p.estado !== 'cancelado')
        .reduce((acc, p) => acc + parseFloat(p.total), 0);
      return { ...data, compras, totalGastado, esFrecuente: compras >= 3 };
    });

    if (ordenado === 'compras') result.sort((a, b) => b.compras - a.compras);
    if (ordenado === 'gasto') result.sort((a, b) => b.totalGastado - a.totalGastado);

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const client = await User.findByPk(req.params.id, {
      attributes: ['id', 'nombre', 'apellido', 'email', 'telefono', 'direccion', 'activo', 'createdAt'],
      include: [{
        model: Order,
        as: 'pedidos',
        include: [{
          model: OrderItem,
          as: 'items',
          include: ['producto', 'variante']
        }]
      }]
    });

    if (!client) return res.status(404).json({ error: 'Cliente no encontrado.' });
    res.json(client);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};