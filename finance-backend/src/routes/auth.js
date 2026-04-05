const router     = require('express').Router();
const controller = require('../controllers/authController');
const auth       = require('../middleware/auth');
const validate   = require('../middleware/validate');
const { registerSchema, loginSchema } = require('../utils/validators');

// Public
router.post('/register', validate(registerSchema), controller.register);
router.post('/login',    validate(loginSchema),    controller.login);

// Protected
router.get('/me', auth, controller.me);

module.exports = router;