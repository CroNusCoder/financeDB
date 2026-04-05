const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Finance Data Processing and Access Control API',
      version: '1.0.0',
      description: `
A RESTful backend for a finance dashboard system with role-based access control.

## Roles
- **Viewer** — can only view their own transactions and dashboard summary
- **Analyst** — can create, update, delete transactions and access insights
- **Admin** — full access across all users and records

## Authentication
Use the \`/api/auth/login\` endpoint to get a token, then click **Authorize** and enter:
\`Bearer <your_token>\`
      `,
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Local development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        // ── User ──────────────────────────────────────
        User: {
          type: 'object',
          properties: {
            id:         { type: 'integer', example: 1 },
            name:       { type: 'string',  example: 'Partha' },
            email:      { type: 'string',  example: 'partha@example.com' },
            role:       { type: 'string',  enum: ['viewer', 'analyst', 'admin'] },
            status:     { type: 'string',  enum: ['active', 'inactive'] },
            created_at: { type: 'string',  example: '2024-04-01 10:00:00' },
          },
        },

        // ── Transaction ───────────────────────────────
        Transaction: {
          type: 'object',
          properties: {
            id:         { type: 'integer', example: 1 },
            user_id:    { type: 'integer', example: 2 },
            amount:     { type: 'number',  example: 5000 },
            type:       { type: 'string',  enum: ['income', 'expense'] },
            category:   { type: 'string',  example: 'salary' },
            date:       { type: 'string',  example: '2024-04-01' },
            notes:      { type: 'string',  example: 'April salary' },
            created_at: { type: 'string',  example: '2024-04-01 10:00:00' },
          },
        },

        // ── Dashboard Summary ─────────────────────────
        Summary: {
          type: 'object',
          properties: {
            total_income:       { type: 'number',  example: 15000 },
            total_expenses:     { type: 'number',  example: 8000 },
            net_balance:        { type: 'number',  example: 7000 },
            total_transactions: { type: 'integer', example: 12 },
          },
        },

        // ── Error ─────────────────────────────────────
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error:   { type: 'string',  example: 'Error message here' },
          },
        },

        ValidationError: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error:   { type: 'string',  example: 'Validation failed' },
            details: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field:   { type: 'string', example: 'amount' },
                  message: { type: 'string', example: 'Amount must be positive' },
                },
              },
            },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },

  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);
module.exports = swaggerSpec;