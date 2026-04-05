const router     = require('express').Router();
const controller = require('../controllers/dashboardController');
const auth       = require('../middleware/auth');
const { minRole } = require('../middleware/roleGuard');

router.use(auth);


router.get('/',           controller.getDashboard);
router.get('/summary',    controller.getSummary);
router.get('/recent',     controller.getRecentActivity);

router.get('/categories', minRole('analyst'), controller.getCategoryTotals);
router.get('/trends',     minRole('analyst'), controller.getMonthlyTrends);

module.exports = router;