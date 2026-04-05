const router     = require('express').Router();
const controller = require('../controllers/dashboardController');
const auth       = require('../middleware/auth');
const { minRole } = require('../middleware/roleGuard');

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Aggregated financial analytics
 */

/**
 * @swagger
 * /api/dashboard:
 *   get:
 *     summary: Full dashboard — summary, categories, trends, recent activity
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Full dashboard data
 */
router.get('/', auth, controller.getDashboard);

/**
 * @swagger
 * /api/dashboard/summary:
 *   get:
 *     summary: Total income, expenses, net balance, transaction count
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Summary data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Summary'
 */
router.get('/summary', auth, controller.getSummary);

/**
 * @swagger
 * /api/dashboard/recent:
 *   get:
 *     summary: Most recent transactions
 *     tags: [Dashboard]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 5 }
 *     responses:
 *       200:
 *         description: Recent transactions
 */
router.get('/recent', auth, controller.getRecentActivity);

/**
 * @swagger
 * /api/dashboard/categories:
 *   get:
 *     summary: Totals grouped by category and type (Analyst+)
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Category totals
 *       403:
 *         description: Analyst or Admin only
 */
router.get('/categories', auth, minRole('analyst'), controller.getCategoryTotals);

/**
 * @swagger
 * /api/dashboard/trends:
 *   get:
 *     summary: Monthly income vs expenses (Analyst+)
 *     tags: [Dashboard]
 *     parameters:
 *       - in: query
 *         name: months
 *         schema: { type: integer, default: 6 }
 *         description: How many months back to include
 *     responses:
 *       200:
 *         description: Monthly trend data
 *       403:
 *         description: Analyst or Admin only
 */
router.get('/trends', auth, minRole('analyst'), controller.getMonthlyTrends);

module.exports = router;