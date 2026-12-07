const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Product = require('./Product');

const ProductImage = sequelize.define('ProductImage', {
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
  url: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  esPrincipal: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  orden: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'producto_imagenes'
});

ProductImage.belongsTo(Product, { foreignKey: 'productoId', as: 'producto' });
Product.hasMany(ProductImage, { foreignKey: 'productoId', as: 'imagenes' });

module.exports = ProductImage;