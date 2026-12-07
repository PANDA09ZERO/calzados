const router = require('express').Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const controller = require('../controllers/user.controller');

router.get('/roles', auth, controller.getRoles);

router.get('/', auth, authorize('administrador', 'vendedor'), controller.getAll);
router.get('/:id', auth, authorize('administrador', 'vendedor'), controller.getById);
router.post('/', auth, authorize('administrador'), controller.create);
router.put('/:id', auth, authorize('administrador'), controller.update);
router.patch('/:id/activo', auth, authorize('administrador'), controller.toggleActive);

router.put('/perfil', auth, controller.updateProfile);
router.put('/perfil/contrasena', auth, controller.changePassword);

module.exports = router;