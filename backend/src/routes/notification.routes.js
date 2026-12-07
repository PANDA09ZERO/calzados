const router = require('express').Router();
const auth = require('../middleware/auth');
const controller = require('../controllers/notification.controller');

router.get('/', auth, controller.getAll);
router.get('/no-leidas', auth, controller.getUnreadCount);
router.patch('/:id/leer', auth, controller.markAsRead);
router.patch('/leer-todas', auth, controller.markAllAsRead);

module.exports = router;