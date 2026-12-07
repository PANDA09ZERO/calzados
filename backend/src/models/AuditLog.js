const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');

const AuditLog = sequelize.define('AuditLog', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  usuarioId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: User, key: 'id' }
  },
  accion: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  modulo: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  elementoAfectado: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  detalles: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  fecha: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'auditoria'
});

AuditLog.belongsTo(User, { foreignKey: 'usuarioId', as: 'usuario' });

module.exports = AuditLog;