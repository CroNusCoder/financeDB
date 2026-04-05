const { ZodError } = require('zod');

/**
 * Usage in a route:
 *   router.post('/', validate(myZodSchema), controller)
 */
function validate(schema) {
  return (req, res, next) => {
    try {
      // parse() throws if validation fails
      // It also strips unknown fields and coerces types
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        // Format zod errors into a clean array
        const errors = err.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));

        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: errors,
        });
      }
      next(err);
    }
  };
}

module.exports = validate;