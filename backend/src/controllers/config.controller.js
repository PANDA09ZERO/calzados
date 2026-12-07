const { SystemConfig } = require('../models');
const { logAudit } = require('../utils/auditLogger');

const defaultConfig = {
  'tienda_nombre': 'Tienda de Calzado',
  'tienda_logo': '',
  'whatsapp_numero': '51987654321',
  'direccion': 'Av. Primavera 450, Lima',
  'horarios': 'Lun - Sáb: 10am - 8pm',
  'moneda': 'S/',
  'redes_facebook': '#',
  'redes_instagram': '#',
  'redes_tiktok': '#',
  'mensaje_whatsapp_pedido': 'Hola {tienda}, quiero ordenar mi pedido {pedido}. Total: {total}',
  'metodos_entrega': 'Recojo en tienda, Delivery'
};

exports.getAll = async (req, res) => {
  try {
    const configs = await SystemConfig.findAll();
    const result = {};
    configs.forEach(c => { result[c.clave] = c.valor; });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const updates = req.body;
    const saved = [];

    for (const [clave, valor] of Object.entries(updates)) {
      const [config] = await SystemConfig.findOrCreate({
        where: { clave },
        defaults: { clave, valor, descripcion: '' }
      });
      await config.update({ valor });
      saved.push({ clave, valor });
    }

    await logAudit(req, 'configuracion', 'actualizar', 'Configuración del sistema', updates);
    res.json({ mensaje: 'Configuración actualizada.', configuraciones: saved });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getPublic = async (req, res) => {
  try {
    const configs = await SystemConfig.findAll();
    const result = {};
    configs.forEach(c => { result[c.clave] = c.valor; });

    res.json({
      tienda_nombre: result.tienda_nombre || 'Tienda de Calzado',
      whatsapp_numero: result.whatsapp_numero || '51987654321',
      direccion: result.direccion || '',
      horarios: result.horarios || '',
      moneda: result.moneda || 'S/',
      redes_facebook: result.redes_facebook || '#',
      redes_instagram: result.redes_instagram || '#',
      redes_tiktok: result.redes_tiktok || '#',
      metodos_entrega: result.metodos_entrega || ''
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};