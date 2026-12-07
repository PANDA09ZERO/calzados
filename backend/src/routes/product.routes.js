const router = require('express').Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const controller = require('../controllers/product.controller');

router.get('/', controller.getAll);
router.get('/stock/estados', auth, authorize('administrador', 'almacenero'), controller.getStockEstados);
router.get('/buscar', controller.getAll);
router.get('/:id', controller.getById);

router.post('/', auth, authorize('administrador', 'vendedor'), controller.create);
router.put('/:id', auth, authorize('administrador', 'vendedor'), controller.update);
router.patch('/:id/activo', auth, authorize('administrador', 'vendedor'), controller.toggleActive);

module.exports = router;