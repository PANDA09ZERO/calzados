const AuditLog = require('../models/AuditLog');

const logAudit = async (req, modulo, accion, elementoAfectado = null, detalles = null) => {
  try {
    await AuditLog.create({
      usuarioId: req.user?.id || null,
      modulo,
      accion,
      elementoAfectado,
      detalles: detalles ? JSON.stringify(detalles) : null
    });
  } catch (error) {
    console.error('Error al registrar auditoría:', error.message);
  }
};

module.exports = { logAudit };