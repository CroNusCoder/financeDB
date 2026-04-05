const router     = require('express').Router();
const controller = require('../controllers/dashboardController');
const auth       = require('../middleware/auth');
const { minRole } = require('../middleware/roleGuard');

router.use(auth);

// All roles can see dashboard
router.get('/',           controller.getDashboard);
router.get('/summary',    controller.getSummary);
router.get('/recent',     controller.getRecentActivity);

// Analyst and above only
router.get('/categories', minRole('analyst'), controller.getCategoryTotals);
router.get('/trends',     minRole('analyst'), controller.getMonthlyTrends);

module.exports = router;