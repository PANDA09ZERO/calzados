const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const ProductVariant = require('./ProductVariant');

const InventoryMovement = sequelize.define('InventoryMovement', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  varianteId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: ProductVariant, key: 'id' }
  },
  tipo: {
    type: DataTypes.ENUM('entrada', 'salida', 'ajuste'),
    allowNull: false
  },
  cantidad: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  motivo: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  usuarioId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: User, key: 'id' }
  },
  fecha: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'inventario_movimientos'
});

InventoryMovement.belongsTo(ProductVariant, { foreignKey: 'varianteId', as: 'variante' });
InventoryMovement.belongsTo(User, { foreignKey: 'usuarioId', as: 'usuario' });

module.exports = InventoryMovement;