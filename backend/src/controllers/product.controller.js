const { Product, ProductVariant, ProductImage } = require('../models');
const { Op } = require('sequelize');
const { logAudit } = require('../utils/auditLogger');

const productInclude = [
  { association: 'categoria' },
  { association: 'marca' },
  { association: 'variantes' },
  { association: 'imagenes' },
  { association: 'promociones', required: false }
];

exports.getAll = async (req, res) => {
  try {
    const {
      categoria, marca, talla, color, precioMin, precioMax,
      disponibilidad, busqueda, destacados, ofertas, nuevos, masVendidos, pagina = 1, limite = 12
    } = req.query;

    const where = { activo: true };

    if (categoria) where.categoriaId = categoria;
    if (marca) where.marcaId = marca;
    if (precioMin || precioMax) {
      where.precio = {};
      if (precioMin) where.precio[Op.gte] = precioMin;
      if (precioMax) where.precio[Op.lte] = precioMax;
    }
    if (busqueda) {
      where[Op.or] = [
        { nombre: { [Op.like]: `%${busqueda}%` } },
        { modelo: { [Op.like]: `%${busqueda}%` } },
        { sku: { [Op.like]: `%${busqueda}%` } }
      ];
    }
    if (destacados === 'true') where.esDestacado = true;
    if (ofertas === 'true') where.esOferta = true;
    if (nuevos === 'true') where.esNuevo = true;
    if (masVendidos === 'true') where.esMasVendido = true;

    let include = productInclude;
    if (talla || color) {
      const whereVariantes = {};
      if (talla) whereVariantes.talla = talla;
      if (color) whereVariantes.color = color;
      include = productInclude.map(item => ({
        ...item,
        where: item.association === 'variantes' ? whereVariantes : (item.where || undefined)
      }));
    }

    const limit = Math.min(parseInt(limite) || 12, 100);
    const offset = (parseInt(pagina) - 1) * limit;

    const { rows, count } = await Product.findAndCountAll({
      where,
      include,
      distinct: true,
      limit,
      offset
    });

    let productos = rows.map(p => p.toJSON());

    if (disponibilidad === 'disponible') {
      productos = productos.filter(p =>
        (p.variantes || []).reduce((acc, v) => acc + (v.stock || 0), 0) > 0
      );
    } else if (disponibilidad === 'agotado') {
      productos = productos.filter(p =>
        (p.variantes || []).reduce((acc, v) => acc + (v.stock || 0), 0) === 0
      );
    }

    const result = productos.map(p => {
      const totalStock = (p.variantes || []).reduce((acc, v) => acc + (v.stock || 0), 0);
      const imagenPrincipal = p.imagenes?.find(i => i.esPrincipal)?.url || p.imagenes?.[0]?.url || null;
      return { ...p, totalStock, imagenPrincipal };
    });

    res.json({
      total: count,
      pagina: parseInt(pagina),
      paginas: Math.ceil(count / limit),
      productos: result
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: productInclude
    });

    if (!product) return res.status(404).json({ error: 'Producto no encontrado.' });

    const p = product.toJSON();
    const totalStock = (p.variantes || []).reduce((acc, v) => acc + (v.stock || 0), 0);
    const imagenPrincipal = p.imagenes?.find(i => i.esPrincipal)?.url || p.imagenes?.[0]?.url || null;

    res.json({ ...p, totalStock, imagenPrincipal });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.create = async (req, res) => {
  const sequelize = require('../config/database');
  const t = await sequelize.transaction();
  try {
    const { variantes, imagenes, ...productData } = req.body;

    const product = await Product.create(productData, { transaction: t });

    if (variantes && variantes.length) {
      for (const v of variantes) {
        await ProductVariant.create({ ...v, productoId: product.id }, { transaction: t });
      }
    }

    if (imagenes && imagenes.length) {
      for (let i = 0; i < imagenes.length; i++) {
        await ProductImage.create({
          ...imagenes[i],
          productoId: product.id,
          orden: i,
          esPrincipal: i === 0 || imagenes[i].esPrincipal
        }, { transaction: t });
      }
    }

    await t.commit();
    await logAudit(req, 'productos', 'crear', `Producto ${product.sku}`, { nombre: product.nombre });

    const fullProduct = await Product.findByPk(product.id, { include: productInclude });
    res.status(201).json(fullProduct);
  } catch (error) {
    await t.rollback();
    res.status(400).json({ error: error.message });
  }
};

exports.update = async (req, res) => {
  const sequelize = require('../config/database');
  const t = await sequelize.transaction();
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ error: 'Producto no encontrado.' });

    const { variantes, imagenes, ...productData } = req.body;
    await product.update(productData, { transaction: t });

    if (variantes) {
      await ProductVariant.destroy({ where: { productoId: product.id }, transaction: t });
      for (const v of variantes) {
        await ProductVariant.create({ ...v, productoId: product.id }, { transaction: t });
      }
    }

    if (imagenes) {
      await ProductImage.destroy({ where: { productoId: product.id }, transaction: t });
      for (let i = 0; i < imagenes.length; i++) {
        await ProductImage.create({
          ...imagenes[i],
          productoId: product.id,
          orden: i,
          esPrincipal: i === 0 || imagenes[i].esPrincipal
        }, { transaction: t });
      }
    }

    await t.commit();
    await logAudit(req, 'productos', 'actualizar', `Producto ${product.sku}`, { nombre: product.nombre });

    const fullProduct = await Product.findByPk(product.id, {
      include: [
        { association: 'categoria' },
        { association: 'marca' },
        { association: 'variantes' },
        { association: 'imagenes' }
      ]
    });
    res.json(fullProduct);
  } catch (error) {
    await t.rollback();
    res.status(400).json({ error: error.message });
  }
};

exports.toggleActive = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ error: 'Producto no encontrado.' });

    await product.update({ activo: !product.activo });
    await logAudit(req, 'productos', product.activo ? 'desactivar' : 'activar', `Producto ${product.sku}`);
    res.json({ mensaje: `Producto ${product.activo ? 'desactivado' : 'activado'}.` });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.getStockEstados = async (req, res) => {
  try {
    const products = await Product.findAll({
      include: [{ association: 'variantes' }],
      attributes: ['id', 'nombre', 'sku', 'stockMinimo']
    });

    const resumen = products.map(p => {
      const totalStock = (p.variantes || []).reduce((acc, v) => acc + (v.stock || 0), 0);
      let estado = 'disponible';
      if (totalStock === 0) estado = 'agotado';
      else if (totalStock <= p.stockMinimo) estado = 'stock_bajo';
      return { ...p.toJSON(), totalStock, estado };
    });

    res.json({
      total: resumen.length,
      disponibles: resumen.filter(p => p.estado === 'disponible').length,
      stockBajo: resumen.filter(p => p.estado === 'stock_bajo').length,
      agotados: resumen.filter(p => p.estado === 'agotado').length,
      productos: resumen
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};