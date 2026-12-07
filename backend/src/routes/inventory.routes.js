const router = require('express').Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const controller = require('../controllers/inventory.controller');

router.get('/stock', auth, authorize('administrador', 'almacenero'), controller.getStock);
router.get('/movimientos', auth, authorize('administrador', 'almacenero'), controller.getMovements);
router.get('/alertas', auth, authorize('administrador', 'almacenero'), controller.alertsLowStock);
router.post('/movimientos', auth, authorize('administrador', 'almacenero'), controller.registerMovement);

module.exports = router;