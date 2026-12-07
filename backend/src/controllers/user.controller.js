const { User, Role } = require('../models');
const { logAudit } = require('../utils/auditLogger');

exports.getAll = async (req, res) => {
  try {
    const users = await User.findAll({
      include: [{ association: 'rol' }],
      attributes: { exclude: ['password'] }
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      include: [{ association: 'rol' }],
      attributes: { exclude: ['password'] }
    });
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado.' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const user = await User.create(req.body);
    await logAudit(req, 'usuarios', 'crear', `Usuario ${user.email}`, req.body);
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado.' });

    await user.update(req.body);
    await logAudit(req, 'usuarios', 'actualizar', `Usuario ${user.email}`, req.body);
    res.json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado.' });

    const { nombre, apellido, telefono, direccion } = req.body;
    await user.update({ nombre, apellido, telefono, direccion });
    res.json({ mensaje: 'Perfil actualizado.', usuario: user });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { passwordActual, nuevaPassword } = req.body;
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado.' });

    const valid = await user.comparePassword(passwordActual);
    if (!valid) return res.status(400).json({ error: 'Contraseña actual incorrecta.' });

    await user.update({ password: nuevaPassword });
    res.json({ mensaje: 'Contraseña actualizada.' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.toggleActive = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado.' });

    await user.update({ activo: !user.activo });
    await logAudit(req, 'usuarios', user.activo ? 'desactivar' : 'activar', `Usuario ${user.email}`);
    res.json({ mensaje: `Usuario ${user.activo ? 'desactivado' : 'activado'}.` });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.getRoles = async (req, res) => {
  try {
    const roles = await Role.findAll();
    res.json(roles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};