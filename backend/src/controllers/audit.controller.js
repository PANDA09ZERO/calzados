const { AuditLog } = require('../models');
const { Op } = require('sequelize');
const sequelize = require('../config/database');

exports.getAll = async (req, res) => {
  try {
    const { usuarioId, modulo, accion, desde, hasta, pagina = 1, limite = 50 } = req.query;
    const where = {};

    if (usuarioId) where.usuarioId = usuarioId;
    if (modulo) where.modulo = modulo;
    if (accion) where.accion = accion;
    if (desde && hasta) {
      where.fecha = { [Op.between]: [new Date(desde), new Date(hasta)] };
    }

    const offset = (pagina - 1) * limite;
    const { rows, count } = await AuditLog.findAndCountAll({
      where,
      include: [{ association: 'usuario', attributes: ['id', 'nombre', 'apellido', 'email'] }],
      limit: parseInt(limite),
      offset,
      order: [['fecha', 'DESC']]
    });

    res.json({ total: count, pagina: parseInt(pagina), paginas: Math.ceil(count / limite), registros: rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getModulos = async (req, res) => {
  try {
    const [rows] = await sequelize.query(
      'SELECT DISTINCT modulo FROM auditoria ORDER BY modulo'
    );
    res.json(rows.map(r => r.modulo));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};