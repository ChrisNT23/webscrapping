const ExcelJS = require('exceljs');
const path = require('path');

// Servicio para generar archivos Excel
class ExcelService {
  // Generar Excel con todas las empresas
  async generateExcel(companies) {
    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Empresas');

      // Definir columnas
      worksheet.columns = [
        { header: 'Empresa', key: 'name', width: 30 },
        { header: 'Categoría', key: 'category', width: 20 },
        { header: 'Ciudad', key: 'city', width: 15 },
        { header: 'Dirección', key: 'address', width: 40 },
        { header: 'Teléfono', key: 'phone', width: 20 },
        { header: 'Web', key: 'website', width: 35 },
        { header: 'Emails', key: 'emails', width: 40 },
        { header: 'Rating', key: 'rating', width: 10 },
        { header: 'Fuente', key: 'source', width: 15 },
        { header: 'Fecha Extracción', key: 'created_at', width: 20 }
      ];

      // Estilo para el encabezado
      worksheet.getRow(1).font = {
        bold: true,
        size: 12,
        color: { argb: 'FFFFFFFF' }
      };
      worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF4472C4' }
      };
      worksheet.getRow(1).alignment = {
        vertical: 'middle',
        horizontal: 'center'
      };

      // Agregar datos
      companies.forEach(company => {
        worksheet.addRow({
          name: company.name || '',
          category: company.category || '',
          city: company.city || '',
          address: company.address || '',
          phone: company.phone || '',
          website: company.website || '',
          emails: company.emails || '',
          rating: company.rating || 0,
          source: company.source || 'Google Places',
          created_at: company.created_at || ''
        });
      });

      // Ajustar altura de filas
      worksheet.eachRow((row, rowNumber) => {
        row.height = 25;
      });

      // Generar nombre de archivo con fecha
      const date = new Date();
      const dateStr = date.toISOString().split('T')[0];
      const fileName = `leadfinder-ecuador-${dateStr}.xlsx`;
      const filePath = path.join(__dirname, '../../exports', fileName);

      // Crear directorio de exports si no existe
      const fs = require('fs');
      const exportsDir = path.join(__dirname, '../../exports');
      if (!fs.existsSync(exportsDir)) {
        fs.mkdirSync(exportsDir, { recursive: true });
      }

      // Guardar archivo
      await workbook.xlsx.writeFile(filePath);

      return {
        filePath,
        fileName,
        success: true
      };
    } catch (error) {
      console.error('Error generando Excel:', error.message);
      throw error;
    }
  }

  // Generar Excel con filtros
  async generateFilteredExcel(companies, filters) {
    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Empresas');

      worksheet.columns = [
        { header: 'Empresa', key: 'name', width: 30 },
        { header: 'Categoría', key: 'category', width: 20 },
        { header: 'Ciudad', key: 'city', width: 15 },
        { header: 'Dirección', key: 'address', width: 40 },
        { header: 'Teléfono', key: 'phone', width: 20 },
        { header: 'Web', key: 'website', width: 35 },
        { header: 'Emails', key: 'emails', width: 40 },
        { header: 'Rating', key: 'rating', width: 10 },
        { header: 'Fuente', key: 'source', width: 15 },
        { header: 'Fecha Extracción', key: 'created_at', width: 20 }
      ];

      // Estilo para el encabezado
      worksheet.getRow(1).font = {
        bold: true,
        size: 12,
        color: { argb: 'FFFFFFFF' }
      };
      worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF4472C4' }
      };
      worksheet.getRow(1).alignment = {
        vertical: 'middle',
        horizontal: 'center'
      };

      // Agregar datos filtrados
      companies.forEach(company => {
        worksheet.addRow({
          name: company.name || '',
          category: company.category || '',
          city: company.city || '',
          address: company.address || '',
          phone: company.phone || '',
          website: company.website || '',
          emails: company.emails || '',
          rating: company.rating || 0,
          source: company.source || 'Google Places',
          created_at: company.created_at || ''
        });
      });

      // Ajustar altura de filas
      worksheet.eachRow((row, rowNumber) => {
        row.height = 25;
      });

      // Generar nombre de archivo con fecha y filtros
      const date = new Date();
      const dateStr = date.toISOString().split('T')[0];
      let fileName = `leadfinder-ecuador-${dateStr}`;
      
      if (filters.city) fileName += `-${filters.city}`;
      if (filters.category) fileName += `-${filters.category}`;
      
      fileName += '.xlsx';
      const filePath = path.join(__dirname, '../../exports', fileName);

      // Crear directorio de exports si no existe
      const fs = require('fs');
      const exportsDir = path.join(__dirname, '../../exports');
      if (!fs.existsSync(exportsDir)) {
        fs.mkdirSync(exportsDir, { recursive: true });
      }

      // Guardar archivo
      await workbook.xlsx.writeFile(filePath);

      return {
        filePath,
        fileName,
        success: true
      };
    } catch (error) {
      console.error('Error generando Excel filtrado:', error.message);
      throw error;
    }
  }
}

module.exports = new ExcelService();
