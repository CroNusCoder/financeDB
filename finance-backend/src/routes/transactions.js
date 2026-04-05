const router     = require('express').Router();
const controller = require('../controllers/transactionController');
const auth       = require('../middleware/auth');
const { minRole } = require('../middleware/roleGuard');
const validate   = require('../middleware/validate');
const {
  transactionSchema,
  updateTransactionSchema,
} = require('../utils/validators');

/**
 * @swagger
 * tags:
 *   name: Transactions
 *   description: Financial record management
 */

/**
 * @swagger
 * /api/transactions:
 *   get:
 *     summary: Get transactions (filtered, paginated)
 *     tags: [Transactions]
 *     parameters:
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [income, expense] }
 *       - in: query
 *         name: category
 *         schema: { type: string, example: salary }
 *       - in: query
 *         name: date_from
 *         schema: { type: string, example: '2024-01-01' }
 *       - in: query
 *         name: date_to
 *         schema: { type: string, example: '2024-12-31' }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200:
 *         description: Paginated list of transactions
 */
router.get('/', auth, controller.getAll);

/**
 * @swagger
 * /api/transactions/{id}:
 *   get:
 *     summary: Get a single transaction by ID
 *     tags: [Transactions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Transaction found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Transaction'
 *       404:
 *         description: Transaction not found
 */
router.get('/:id', auth, controller.getOne);

/**
 * @swagger
 * /api/transactions:
 *   post:
 *     summary: Create a transaction (Analyst+)
 *     tags: [Transactions]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount, type, category, date]
 *             properties:
 *               amount:   { type: number,  example: 5000 }
 *               type:     { type: string,  enum: [income, expense] }
 *               category: { type: string,  example: salary }
 *               date:     { type: string,  example: '2024-04-01' }
 *               notes:    { type: string,  example: April salary }
 *     responses:
 *       201:
 *         description: Transaction created
 *       400:
 *         description: Validation error
 *       403:
 *         description: Analyst or Admin only
 */
router.post('/', auth, minRole('analyst'), validate(transactionSchema), controller.create);

/**
 * @swagger
 * /api/transactions/{id}:
 *   patch:
 *     summary: Update a transaction (Analyst+, own only)
 *     tags: [Transactions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount:   { type: number,  example: 5500 }
 *               type:     { type: string,  enum: [income, expense] }
 *               category: { type: string,  example: bonus }
 *               date:     { type: string,  example: '2024-04-02' }
 *               notes:    { type: string,  example: Updated amount }
 *     responses:
 *       200:
 *         description: Transaction updated
 *       404:
 *         description: Transaction not found
 */
router.patch('/:id', auth, minRole('analyst'), validate(updateTransactionSchema), controller.update);

/**
 * @swagger
 * /api/transactions/{id}:
 *   delete:
 *     summary: Soft delete a transaction (Analyst+, own only)
 *     tags: [Transactions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Transaction deleted
 *       404:
 *         description: Transaction not found
 */
router.delete('/:id', auth, minRole('analyst'), controller.remove);

module.exports = router;