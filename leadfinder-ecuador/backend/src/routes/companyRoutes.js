const express = require('express');
const router = express.Router();
const companyController = require('../controllers/companyController');
const path = require('path');

// Ruta para buscar empresas
router.post('/search', companyController.searchCompanies.bind(companyController));

// Ruta para obtener todas las empresas
router.get('/', companyController.getAllCompanies.bind(companyController));

// Ruta para obtener estadísticas
router.get('/stats', companyController.getStats.bind(companyController));

// Ruta para exportar a Excel
router.get('/export', companyController.exportExcel.bind(companyController));

// Ruta para descargar archivo Excel
router.get('/download/:filename', (req, res) => {
  const { filename } = req.params;
  const filePath = path.join(__dirname, '../../exports', filename);
  
  res.download(filePath, (err) => {
    if (err) {
      console.error('Error descargando archivo:', err);
      res.status(404).json({
        success: false,
        message: 'Archivo no encontrado'
      });
    }
  });
});

// Ruta para eliminar una empresa
router.delete('/:id', companyController.deleteCompany.bind(companyController));

module.exports = router;
