const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Product = require('./Product');

const ProductVariant = sequelize.define('ProductVariant', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  productoId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: Product, key: 'id' }
  },
  talla: {
    type: DataTypes.STRING(10),
    allowNull: false
  },
  color: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  stock: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'producto_variantes',
  indexes: [
    {
      unique: true,
      fields: ['producto_id', 'talla', 'color']
    }
  ]
});

ProductVariant.belongsTo(Product, { foreignKey: 'productoId', as: 'producto' });
Product.hasMany(ProductVariant, { foreignKey: 'productoId', as: 'variantes' });

module.exports = ProductVariant;