const router = require('express').Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const controller = require('../controllers/category.controller');

router.get('/', controller.getAll);
router.get('/:id', controller.getById);

router.post('/', auth, authorize('administrador'), controller.create);
router.put('/:id', auth, authorize('administrador'), controller.update);
router.patch('/:id/activo', auth, authorize('administrador'), controller.toggleActive);

module.exports = router;