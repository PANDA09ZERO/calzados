const router = require('express').Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const controller = require('../controllers/config.controller');

router.get('/public', controller.getPublic);

router.get('/', auth, authorize('administrador'), controller.getAll);
router.put('/', auth, authorize('administrador'), controller.update);

module.exports = router;