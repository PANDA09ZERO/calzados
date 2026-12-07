const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Category = require('./Category');
const Brand = require('./Brand');

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  sku: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  nombre: {
    type: DataTypes.STRING(150),
    allowNull: false
  },
  modelo: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  precio: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  precioPromocional: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  categoriaId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: Category, key: 'id' }
  },
  marcaId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: Brand, key: 'id' }
  },
  stockMinimo: {
    type: DataTypes.INTEGER,
    defaultValue: 5
  },
  esNuevo: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  esDestacado: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  esOferta: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  esMasVendido: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  activo: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'productos'
});

Product.belongsTo(Category, { foreignKey: 'categoriaId', as: 'categoria' });
Product.belongsTo(Brand, { foreignKey: 'marcaId', as: 'marca' });
Category.hasMany(Product, { foreignKey: 'categoriaId', as: 'Productos' });
Brand.hasMany(Product, { foreignKey: 'marcaId', as: 'Productos' });

module.exports = Product;