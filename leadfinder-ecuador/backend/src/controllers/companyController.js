const db = require('../db');
const overpassService = require('../services/overpassService');
const categoryMapper = require('../services/categoryMapper');
const emailScraperService = require('../services/emailScraperService');
const excelService = require('../services/excelService');

class CompanyController {
  async searchCompanies(req, res) {
    try {
      const category = req.body.category || req.body.query;
      const { city, limit = 25 } = req.body;

      if (!category || !city) {
        return res.status(400).json({
          success: false,
          message: 'category (o query) y city son requeridos'
        });
      }

      console.log('[Search] Iniciando búsqueda:', { category, city, limit });

      const places = await overpassService.searchPlaces(category, city, parseInt(limit, 10));

      if (!places || places.length === 0) {
        console.log('[Search] No se encontraron resultados en Overpass');
        return res.json({
          success: true,
          message: 'No se encontraron empresas en OpenStreetMap para esta categoría y ciudad',
          data: [],
          stats: {
            totalFound: 0,
            saved: 0,
            withEmail: 0,
            withoutEmail: 0,
            withoutWebsite: 0
          }
        });
      }

      const savedCompanies = [];
      let withEmail = 0;
      let withoutEmail = 0;
      let withoutWebsite = 0;

      // Procesar en lotes de tamaño 5 para optimizar el scraping en paralelo sin saturar
      const batchSize = 5;
      const processedResults = [];

      for (let i = 0; i < places.length; i += batchSize) {
        const batch = places.slice(i, i + batchSize);
        const batchPromises = batch.map(async (place) => {
          try {
            const existingCompany = await this.getCompanyByPlaceId(place.place_id);

            if (existingCompany) {
              return existingCompany;
            }

            let emails = [];

            // Si ya tiene email en OpenStreetMap, usarlo directamente
            if (place.email) {
              emails = [place.email];
              console.log(`[Search] Email encontrado en OSM para ${place.name}: ${place.email}`);
            } else if (place.website) {
              // Si tiene website, llamar al scraper para buscar más correos
              console.log(`[Search] Scrapeando website de ${place.name}: ${place.website}`);
              try {
                emails = await emailScraperService.extractEmails(place.website);
                if (emails.length > 0) {
                  console.log(`[Search] Emails encontrados via scraping para ${place.name}: ${emails.join(', ')}`);
                }
              } catch (scrapeError) {
                console.error(`[Search] Error scraping ${place.website}:`, scrapeError.message);
              }
            }

            // Si no tiene website ni email, igual guardar la empresa con los datos disponibles
            if (!place.email && !place.website) {
              console.log(`[Search] Guardando ${place.name} sin email ni website (solo datos OSM)`);
            }

            const mappedCategory = categoryMapper.hasCategory(category)
              ? categoryMapper.getCategoryName(category)
              : overpassService.getCategory(place.types);

            const company = await this.saveCompany({
              name: place.name,
              category: mappedCategory,
              city,
              address: place.address,
              phone: place.phone,
              website: place.website,
              emails: emails.join(', '),
              rating: place.rating,
              place_id: place.place_id,
              source: 'OpenStreetMap/Overpass'
            });

            return company;
          } catch (error) {
            console.error(`[Search] Error procesando lugar ${place.name}:`, error.message);
            return null;
          }
        });

        const results = await Promise.all(batchPromises);
        processedResults.push(...results);
      }

      for (const company of processedResults) {
        if (company) {
          savedCompanies.push(company);
          if (company.emails) withEmail += 1;
          else withoutEmail += 1;
          if (!company.website) withoutWebsite += 1;
        }
      }

      console.log('[Search] Cantidad guardada en SQLite:', savedCompanies.length);
      console.log('[Search] Con email:', withEmail, '| Sin email:', withoutEmail, '| Sin website:', withoutWebsite);

      res.json({
        success: true,
        message: `Se encontraron ${places.length} empresas, ${savedCompanies.length} guardadas`,
        data: savedCompanies,
        stats: {
          totalFound: places.length,
          saved: savedCompanies.length,
          withEmail,
          withoutEmail,
          withoutWebsite
        }
      });
    } catch (error) {
      console.error('Error en searchCompanies:', error);
      res.status(500).json({
        success: false,
        message: 'Error al buscar empresas',
        error: error.message
      });
    }
  }

  async testOverpass(req, res) {
    try {
      const result = await overpassService.testQuitoRestaurants();

      res.json({
        success: true,
        message: result.uniqueCount > 0
          ? `Overpass respondió con ${result.uniqueCount} restaurantes en Quito`
          : 'Overpass no devolvió resultados para la prueba de Quito',
        data: result
      });
    } catch (error) {
      console.error('Error en testOverpass:', error);
      res.status(500).json({
        success: false,
        message: 'Error al ejecutar prueba de Overpass',
        error: error.message
      });
    }
  }

  async getAllCompanies(req, res) {
    try {
      const { city, category } = req.query;

      let query = 'SELECT * FROM companies';
      const params = [];

      if (city || category) {
        query += ' WHERE';
        const conditions = [];

        if (city) {
          conditions.push(' city LIKE ?');
          params.push(`%${city}%`);
        }

        if (category) {
          conditions.push(' category LIKE ?');
          params.push(`%${category}%`);
        }

        query += conditions.join(' AND');
      }

      query += ' ORDER BY created_at DESC';

      db.all(query, params, (err, rows) => {
        if (err) {
          console.error('Error obteniendo empresas:', err);
          return res.status(500).json({
            success: false,
            message: 'Error al obtener empresas'
          });
        }

        res.json({
          success: true,
          data: rows
        });
      });
    } catch (error) {
      console.error('Error en getAllCompanies:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener empresas',
        error: error.message
      });
    }
  }

  async getStats(req, res) {
    try {
      const stats = {
        total: 0,
        withEmail: 0,
        withoutEmail: 0,
        withoutWebsite: 0,
        lastSearch: null
      };

      db.get('SELECT COUNT(*) as count FROM companies', (err, row) => {
        if (err) {
          console.error('Error obteniendo total:', err);
          return res.status(500).json({
            success: false,
            message: 'Error al obtener estadísticas'
          });
        }
        stats.total = row.count;

        db.get(
          'SELECT COUNT(*) as count FROM companies WHERE emails IS NOT NULL AND emails != ""',
          (err, row) => {
            if (err) {
              console.error('Error obteniendo con email:', err);
              return res.status(500).json({
                success: false,
                message: 'Error al obtener estadísticas'
              });
            }
            stats.withEmail = row.count;
            stats.withoutEmail = stats.total - stats.withEmail;

            db.get(
              'SELECT COUNT(*) as count FROM companies WHERE website IS NULL OR website = ""',
              (err, row) => {
                if (err) {
                  console.error('Error obteniendo sin website:', err);
                  return res.status(500).json({
                    success: false,
                    message: 'Error al obtener estadísticas'
                  });
                }
                stats.withoutWebsite = row.count;

                db.get(
                  'SELECT created_at FROM companies ORDER BY created_at DESC LIMIT 1',
                  (err, row) => {
                    if (err) {
                      console.error('Error obteniendo última búsqueda:', err);
                      return res.status(500).json({
                        success: false,
                        message: 'Error al obtener estadísticas'
                      });
                    }
                    stats.lastSearch = row ? row.created_at : null;

                    res.json({
                      success: true,
                      data: stats
                    });
                  }
                );
              }
            );
          }
        );
      });
    } catch (error) {
      console.error('Error en getStats:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener estadísticas',
        error: error.message
      });
    }
  }

  async deleteCompany(req, res) {
    try {
      const { id } = req.params;

      db.run('DELETE FROM companies WHERE id = ?', [id], function onDelete(err) {
        if (err) {
          console.error('Error eliminando empresa:', err);
          return res.status(500).json({
            success: false,
            message: 'Error al eliminar empresa'
          });
        }

        res.json({
          success: true,
          message: 'Empresa eliminada exitosamente'
        });
      });
    } catch (error) {
      console.error('Error en deleteCompany:', error);
      res.status(500).json({
        success: false,
        message: 'Error al eliminar empresa',
        error: error.message
      });
    }
  }

  async exportExcel(req, res) {
    try {
      const { city, category } = req.query;

      let query = 'SELECT * FROM companies';
      const params = [];

      if (city || category) {
        query += ' WHERE';
        const conditions = [];

        if (city) {
          conditions.push(' city LIKE ?');
          params.push(`%${city}%`);
        }

        if (category) {
          conditions.push(' category LIKE ?');
          params.push(`%${category}%`);
        }

        query += conditions.join(' AND');
      }

      query += ' ORDER BY created_at DESC';

      db.all(query, params, async (err, rows) => {
        if (err) {
          console.error('Error obteniendo empresas para exportar:', err);
          return res.status(500).json({
            success: false,
            message: 'Error al obtener empresas'
          });
        }

        const filters = { city, category };
        const result = await excelService.generateFilteredExcel(rows, filters);

        res.json({
          success: true,
          message: 'Excel generado exitosamente',
          data: {
            fileName: result.fileName,
            downloadUrl: `/api/download/${result.fileName}`
          }
        });
      });
    } catch (error) {
      console.error('Error en exportExcel:', error);
      res.status(500).json({
        success: false,
        message: 'Error al exportar Excel',
        error: error.message
      });
    }
  }

  async saveCompany(companyData) {
    return new Promise((resolve, reject) => {
      const query = `
        INSERT INTO companies (name, category, city, address, phone, website, emails, rating, place_id, source)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const params = [
        companyData.name,
        companyData.category,
        companyData.city,
        companyData.address,
        companyData.phone,
        companyData.website,
        companyData.emails,
        companyData.rating,
        companyData.place_id,
        companyData.source
      ];

      db.run(query, params, function onInsert(err) {
        if (err) {
          reject(err);
        } else {
          db.get('SELECT * FROM companies WHERE id = ?', [this.lastID], (err, row) => {
            if (err) {
              reject(err);
            } else {
              resolve(row);
            }
          });
        }
      });
    });
  }

  async getCompanyByPlaceId(placeId) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM companies WHERE place_id = ?', [placeId], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }
}

module.exports = new CompanyController();
