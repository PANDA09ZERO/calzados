const router = require('express').Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const controller = require('../controllers/report.controller');

router.get('/dashboard', auth, authorize('administrador', 'vendedor'), controller.dashboard);
router.get('/ventas', auth, authorize('administrador', 'vendedor'), controller.salesReport);
router.get('/ventas/categoria', auth, authorize('administrador', 'vendedor'), controller.salesByCategory);
router.get('/ventas/marca', auth, authorize('administrador', 'vendedor'), controller.salesByBrand);
router.get('/inventario', auth, authorize('administrador', 'vendedor', 'almacenero'), controller.inventoryReport);
router.get('/mas-vendidos', auth, authorize('administrador', 'vendedor'), controller.bestSellers);
router.get('/pedidos', auth, authorize('administrador', 'vendedor'), controller.ordersReport);
router.get('/promociones', auth, authorize('administrador', 'vendedor'), controller.promotionsUsed);
router.get('/clientes-top', auth, authorize('administrador', 'vendedor'), controller.topClients);
router.get('/exportar', auth, authorize('administrador', 'vendedor'), controller.exportReport);

module.exports = router;