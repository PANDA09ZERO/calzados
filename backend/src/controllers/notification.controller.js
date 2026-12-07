const { Notification } = require('../models');
const { Op } = require('sequelize');

exports.getAll = async (req, res) => {
  try {
    const notifications = await Notification.findAll({
      where: {
        [Op.or]: [
          { usuarioId: req.user.id },
          { usuarioId: null }
        ]
      },
      order: [['fecha', 'DESC']],
      limit: 50
    });
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getUnreadCount = async (req, res) => {
  try {
    const count = await Notification.count({
      where: {
        leida: false,
        [Op.or]: [
          { usuarioId: req.user.id },
          { usuarioId: null }
        ]
      }
    });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findByPk(req.params.id);
    if (!notification) return res.status(404).json({ error: 'Notificación no encontrada.' });

    await notification.update({ leida: true });
    res.json({ mensaje: 'Notificación marcada como leída.' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.markAllAsRead = async (req, res) => {
  try {
    await Notification.update(
      { leida: true },
      {
        where: {
          [Op.or]: [
            { usuarioId: req.user.id },
            { usuarioId: null }
          ]
        }
      }
    );
    res.json({ mensaje: 'Todas las notificaciones marcadas como leídas.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};