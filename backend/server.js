const express = require('express');
const cors = require('cors');
const path = require('path');

// Import Routes
const pdfRoutes = require('./routes/pdfRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/pdf', pdfRoutes);

// Health check route
app.get('/', (req, res) => {
  res.json({ status: 'PDF Convert API is running', version: '1.0.0' });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// Auto-select an available port
function startServer(port) {
  const server = app.listen(port, () => {
    console.log(`\n🚀 PDF Convert Backend running on http://localhost:${port}`);
    console.log(`   API Base: http://localhost:${port}/api/pdf`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`⚠️  Port ${port} is busy, trying port ${port + 1}...`);
      startServer(port + 1);
    } else {
      console.error('Server error:', err);
      process.exit(1);
    }
  });
}

startServer(PORT);
