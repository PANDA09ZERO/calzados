const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Role, AuditLog } = require('../models');

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, rol: user.rol?.nombre },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      where: { email },
      include: [{ association: 'rol' }]
    });

    if (!user || !user.activo) {
      return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    const validPassword = await user.comparePassword(password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    await AuditLog.create({
      usuarioId: user.id,
      accion: 'login',
      modulo: 'auth',
      elementoAfectado: `Usuario ${user.email}`
    });

    const token = generateToken(user);
    const { password: _, ...userData } = user.toJSON();

    res.json({ token, usuario: userData });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.register = async (req, res) => {
  try {
    const { nombre, apellido, email, password, telefono, direccion } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ error: 'El email ya está registrado.' });
    }

    const clienteRole = await Role.findOne({ where: { nombre: 'cliente' } });

    const user = await User.create({
      nombre,
      apellido,
      email,
      password,
      telefono,
      direccion,
      rolId: clienteRole.id
    });

    const { password: _, ...userData } = user.toJSON();
    res.status(201).json({ mensaje: 'Usuario registrado exitosamente.', usuario: userData });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.me = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      include: [{ association: 'rol' }],
      attributes: { exclude: ['password'] }
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};