const path = require('path');
const dotenv = require('dotenv');

// ⚡ CRITICAL: Load environment variables FIRST, before anything else
const envPath = path.resolve(__dirname, '.env');
console.log('📁 Loading .env from:', envPath);
const result = dotenv.config({ path: envPath });

if (result.error) {
  console.error('❌ Error loading .env file:', result.error.message);
} else {
  console.log('✅ .env file loaded successfully\n');
}

// NOW import everything else (after .env is loaded)
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/database');
const orderRoutes = require('./routes/orderRoutes');
const logger = require('./utils/logger');

// Debug environment variables
console.log('🔍 Environment Variables Check:');
console.log('- PORT:', process.env.PORT);
console.log('- NODE_ENV:', process.env.NODE_ENV);
console.log('- MONGODB_URI present:', !!process.env.MONGODB_URI);
console.log('- WHATSAPP_TOKEN present:', !!process.env.WHATSAPP_TOKEN);
console.log('- PHONE_NUMBER_ID:', process.env.PHONE_NUMBER_ID);
console.log('- WHATSAPP_API_URL:', process.env.WHATSAPP_API_URL);
console.log('- VERIFY_TOKEN:', process.env.VERIFY_TOKEN);
console.log('');

// Initialize express app
const app = express();

// Connect to database
connectDB();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Routes
app.use('/api/orders', orderRoutes);

// Webhook routes (separate from /api/orders for clarity)
app.get('/api/webhook', require('./controllers/orderController').verifyWebhook);
app.post('/api/webhook', require('./controllers/orderController').handleWebhook);

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Custom Jewellery Order API',
    version: '1.0.0',
    endpoints: {
      orders: '/api/orders',
      webhook: '/api/webhook',
      health: '/api/health'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error(`Server error: ${err.message}`);
  
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  logger.success(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  console.log(`\n🚀 Server is ready!`);
  console.log(`📍 API: http://localhost:${PORT}`);
  console.log(`📍 Health: http://localhost:${PORT}/api/health`);
  console.log(`📍 Orders: http://localhost:${PORT}/api/orders`);
  console.log(`📍 Webhook: http://localhost:${PORT}/api/webhook\n`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error(`Unhandled Rejection: ${err.message}`);
  process.exit(1);
});