const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Promotion = require('./Promotion');
const Product = require('./Product');

const PromotionProduct = sequelize.define('PromotionProduct', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  promocionId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: Promotion, key: 'id' }
  },
  productoId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: Product, key: 'id' }
  }
}, {
  tableName: 'promocion_productos',
  indexes: [
    {
      unique: true,
      fields: ['promocion_id', 'producto_id']
    }
  ]
});

Promotion.belongsToMany(Product, {
  through: PromotionProduct,
  foreignKey: 'promocionId',
  otherKey: 'productoId',
  as: 'productos'
});
Product.belongsToMany(Promotion, {
  through: PromotionProduct,
  foreignKey: 'productoId',
  otherKey: 'promocionId',
  as: 'promociones'
});

module.exports = PromotionProduct;