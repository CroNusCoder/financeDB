const { z } = require('zod');

const registerSchema = z.object({
  name:     z.string().min(2, 'Name must be at least 2 characters'),
  email:    z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role:     z.enum(['viewer', 'analyst', 'admin']).optional(),
});

const loginSchema = z.object({
  email:    z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

const createUserSchema = z.object({
  name:     z.string().min(2),
  email:    z.string().email(),
  password: z.string().min(6),
  role:     z.enum(['viewer', 'analyst', 'admin']).default('viewer'),
});

const updateUserSchema = z.object({
  name:   z.string().min(2).optional(),
  email:  z.string().email().optional(),
  role:   z.enum(['viewer', 'analyst', 'admin']).optional(),
  status: z.enum(['active', 'inactive']).optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided' }
);

const transactionSchema = z.object({
  amount:   z.number().positive('Amount must be positive'),
  type:     z.enum(['income', 'expense']),
  category: z.string().min(1, 'Category is required'),
  date:     z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  notes:    z.string().optional(),
});

const updateTransactionSchema = transactionSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided' }
);

module.exports = {
  registerSchema,
  loginSchema,
  createUserSchema,
  updateUserSchema,
  transactionSchema,
  updateTransactionSchema,
};