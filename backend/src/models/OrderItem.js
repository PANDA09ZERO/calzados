const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Order = require('./Order');
const ProductVariant = require('./ProductVariant');
const Product = require('./Product');

const OrderItem = sequelize.define('OrderItem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  pedidoId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: Order, key: 'id' }
  },
  varianteId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: ProductVariant, key: 'id' }
  },
  productoId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: Product, key: 'id' }
  },
  cantidad: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  precioUnitario: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  descuentoUnitario: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },
  subtotal: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  }
}, {
  tableName: 'pedido_items'
});

OrderItem.belongsTo(Order, { foreignKey: 'pedidoId', as: 'pedido' });
OrderItem.belongsTo(ProductVariant, { foreignKey: 'varianteId', as: 'variante' });
OrderItem.belongsTo(Product, { foreignKey: 'productoId', as: 'producto' });
Order.hasMany(OrderItem, { foreignKey: 'pedidoId', as: 'items' });

module.exports = OrderItem;