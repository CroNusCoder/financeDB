const router     = require('express').Router();
const controller = require('../controllers/userController');
const auth       = require('../middleware/auth');
const { allowRoles, minRole } = require('../middleware/roleGuard');
const validate   = require('../middleware/validate');
const { createUserSchema, updateUserSchema } = require('../utils/validators');

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User management — Admin only (except self-update)
 */

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get all users (paginated)
 *     tags: [Users]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200:
 *         description: Paginated list of users
 *       403:
 *         description: Admin only
 */
router.get('/', auth, allowRoles('admin'), controller.getAll);

/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Create a new user (Admin only)
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name:     { type: string,  example: John Viewer }
 *               email:    { type: string,  example: john@example.com }
 *               password: { type: string,  example: pass123 }
 *               role:     { type: string,  enum: [viewer, analyst, admin], default: viewer }
 *     responses:
 *       201:
 *         description: User created
 *       403:
 *         description: Admin only
 *       409:
 *         description: Email already exists
 */
router.post('/', auth, allowRoles('admin'), validate(createUserSchema), controller.create);

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Get a user by ID (Analyst+)
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: User found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       404:
 *         description: User not found
 */
router.get('/:id', auth, minRole('analyst'), controller.getOne);

/**
 * @swagger
 * /api/users/{id}:
 *   patch:
 *     summary: Update a user — self or Admin
 *     tags: [Users]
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
 *               name:   { type: string, example: New Name }
 *               email:  { type: string, example: new@example.com }
 *               role:   { type: string, enum: [viewer, analyst, admin] }
 *               status: { type: string, enum: [active, inactive] }
 *     responses:
 *       200:
 *         description: User updated
 *       403:
 *         description: Cannot update another user
 */
router.patch('/:id', auth, validate(updateUserSchema), controller.update);

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Delete a user (Admin only)
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: User deleted
 *       403:
 *         description: Admin only / cannot delete self
 *       404:
 *         description: User not found
 */
router.delete('/:id', auth, allowRoles('admin'), controller.remove);

module.exports = router;