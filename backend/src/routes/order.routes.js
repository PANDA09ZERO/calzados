const router = require('express').Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const controller = require('../controllers/order.controller');

router.post('/', auth, controller.create);

router.get('/mios', auth, controller.getMyOrders);
router.get('/', auth, authorize('administrador', 'vendedor'), controller.getAll);
router.get('/:id', auth, controller.getById);
router.get('/:id/whatsapp', auth, controller.generateWhatsAppLink);

router.patch('/:id/estado', auth, authorize('administrador', 'vendedor'), controller.updateStatus);
router.patch('/:id/observaciones', auth, authorize('administrador', 'vendedor'), controller.updateObservations);
router.post('/:id/cancelar', auth, authorize('administrador', 'vendedor'), controller.cancel);

module.exports = router;