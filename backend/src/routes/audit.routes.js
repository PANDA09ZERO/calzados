const router = require('express').Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const controller = require('../controllers/audit.controller');

router.get('/', auth, authorize('administrador'), controller.getAll);
router.get('/modulos', auth, authorize('administrador'), controller.getModulos);

module.exports = router;