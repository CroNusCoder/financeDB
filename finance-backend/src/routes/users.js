const router     = require('express').Router();
const controller = require('../controllers/userController');
const auth       = require('../middleware/auth');
const { allowRoles, minRole } = require('../middleware/roleGuard');
const validate   = require('../middleware/validate');
const { createUserSchema, updateUserSchema } = require('../utils/validators');

// All user routes require login
router.use(auth);

// Admin only
router.get('/',     allowRoles('admin'),          controller.getAll);
router.post('/',    allowRoles('admin'),
                    validate(createUserSchema),   controller.create);
router.delete('/:id', allowRoles('admin'),        controller.remove);

// Admin or self (service layer enforces self-only for non-admins)
router.get('/:id',    minRole('analyst'),         controller.getOne);
router.patch('/:id',  validate(updateUserSchema), controller.update);

module.exports = router;