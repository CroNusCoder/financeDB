const router     = require('express').Router();
const controller = require('../controllers/userController');
const auth       = require('../middleware/auth');
const { allowRoles, minRole } = require('../middleware/roleGuard');
const validate   = require('../middleware/validate');
const { createUserSchema, updateUserSchema } = require('../utils/validators');

router.use(auth);

router.get('/',     allowRoles('admin'),          controller.getAll);
router.post('/',    allowRoles('admin'),
                    validate(createUserSchema),   controller.create);
router.delete('/:id', allowRoles('admin'),        controller.remove);

router.get('/:id',    minRole('analyst'),         controller.getOne);
router.patch('/:id',  validate(updateUserSchema), controller.update);

module.exports = router;