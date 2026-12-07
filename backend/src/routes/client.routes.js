const router = require('express').Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const controller = require('../controllers/client.controller');

router.get('/', auth, authorize('administrador', 'vendedor'), controller.getAll);
router.get('/:id', auth, authorize('administrador', 'vendedor'), controller.getById);

module.exports = router;