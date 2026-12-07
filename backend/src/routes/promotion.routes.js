const router = require('express').Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const controller = require('../controllers/promotion.controller');

router.get('/', controller.getAll);
router.get('/activas', controller.getActive);
router.get('/:id', controller.getById);
router.post('/validar', controller.validateCode);

router.post('/', auth, authorize('administrador', 'vendedor'), controller.create);
router.put('/:id', auth, authorize('administrador', 'vendedor'), controller.update);
router.patch('/:id/activo', auth, authorize('administrador'), controller.toggleActive);

module.exports = router;