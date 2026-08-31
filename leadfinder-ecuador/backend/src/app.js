const express = require('express');
const cors = require('cors');
require('dotenv').config();

const companyRoutes = require('./routes/companyRoutes');

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const companyController = require('./controllers/companyController');

// Rutas
app.use('/api/companies', companyRoutes);

// Prueba hardcodeada de Overpass (restaurantes en Quito)
app.get('/api/test-overpass', companyController.testOverpass.bind(companyController));

// Ruta de salud
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'LeadFinder Ecuador API funcionando correctamente'
  });
});

// Manejo de errores
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: 'Error interno del servidor',
    error: err.message
  });
});

module.exports = app;
