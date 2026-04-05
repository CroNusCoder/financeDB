const router     = require('express').Router();
const controller = require('../controllers/transactionController');
const auth       = require('../middleware/auth');
const { minRole } = require('../middleware/roleGuard');
const validate   = require('../middleware/validate');
const {
  transactionSchema,
  updateTransactionSchema
} = require('../utils/validators');

router.use(auth);

// Viewers can read, analysts and admins can write
router.get('/',      controller.getAll);
router.get('/:id',   controller.getOne);

router.post('/',     minRole('analyst'),
                     validate(transactionSchema),       controller.create);
router.patch('/:id', minRole('analyst'),
                     validate(updateTransactionSchema), controller.update);
router.delete('/:id', minRole('analyst'),               controller.remove);

module.exports = router;