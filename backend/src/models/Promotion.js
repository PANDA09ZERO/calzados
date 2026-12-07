const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Promotion = sequelize.define('Promotion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING(150),
    allowNull: false
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  tipoDescuento: {
    type: DataTypes.ENUM('porcentaje', 'monto_fijo'),
    allowNull: false
  },
  valorDescuento: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  aplicaA: {
    type: DataTypes.ENUM('producto', 'categoria', 'toda_tienda'),
    allowNull: false
  },
  categoriaId: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  fechaInicio: {
    type: DataTypes.DATE,
    allowNull: false
  },
  fechaFin: {
    type: DataTypes.DATE,
    allowNull: false
  },
  codigoPromocional: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  maxUsos: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  usosActuales: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  activo: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'promociones'
});

module.exports = Promotion;