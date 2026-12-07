const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.rol) {
      return res.status(403).json({ error: 'Acceso denegado.' });
    }

    const rolNombre = req.user.rol.nombre;
    if (!roles.includes(rolNombre)) {
      return res.status(403).json({ error: 'No tienes permisos para esta acción.' });
    }

    next();
  };
};

module.exports = authorize;