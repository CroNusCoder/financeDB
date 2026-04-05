const express      = require('express');
const app          = require('express')();
const initDb       = require('./config/initDb');
const swaggerUi    = require('swagger-ui-express');   // ← ADD
const swaggerSpec  = require('./config/swagger');      // ← ADD

initDb();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Finance Backend API is running',
    version: '1.0.0',
    docs: 'http://localhost:3000/api/docs',   // ← ADD
  });
});

// Swagger UI                                         // ← ADD THIS BLOCK
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'Finance API Docs',
  swaggerOptions: {
    persistAuthorization: true,   // token stays after page refresh
  },
}));

// Routes
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/users',        require('./routes/users'));
app.use('/api/transactions', require('./routes/transactions'));
app.use('/api/dashboard',    require('./routes/dashboard'));

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(`[ERROR] ${err.message}`);
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
    });
  }
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Something went wrong. Please try again later.',
  });
});

module.exports = app;