const axios = require('axios');
const cheerio = require('cheerio');
const URL = require('url').URL;

// Servicio para extraer emails de sitios web
class EmailScraperService {
  constructor() {
    // Regex para encontrar emails
    this.emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    
    // Prefijos de email comunes que queremos priorizar
    this.priorityPrefixes = ['info', 'contacto', 'contact', 'ventas', 'comercial', 'administracion', 'soporte', 'admin'];
    
    // Dominios de email falsos o de prueba a ignorar
    this.ignoreDomains = ['example.com', 'test.com', 'fake.com', 'placeholder.com', 'noreply.com'];
    
    // Timeout para requests (5 segundos)
    this.timeout = 5000;
  }

  // Extraer emails de una URL
  async extractEmails(websiteUrl) {
    try {
      // Sanitizar URL
      const sanitizedUrl = this.sanitizeUrl(websiteUrl);
      if (!sanitizedUrl) {
        return [];
      }

      const emails = new Set();
      
      // Extraer emails de la página principal
      const mainPageEmails = await this.extractEmailsFromPage(sanitizedUrl);
      mainPageEmails.forEach(email => emails.add(email));
      
      // Buscar en páginas de contacto típicas
      const contactPaths = ['/contacto', '/contact', '/nosotros', '/sobre-nosotros', '/ubicacion'];
      
      for (const path of contactPaths) {
        try {
          const contactUrl = sanitizedUrl + path;
          const contactEmails = await this.extractEmailsFromPage(contactUrl);
          contactEmails.forEach(email => emails.add(email));
        } catch (error) {
          // Continuar si una página no existe
          continue;
        }
      }

      // Convertir a array y filtrar
      const emailArray = Array.from(emails);
      return this.filterEmails(emailArray);
    } catch (error) {
      console.error(`Error extrayendo emails de ${websiteUrl}:`, error.message);
      return [];
    }
  }

  // Sanitizar URL
  sanitizeUrl(url) {
    try {
      if (!url || typeof url !== 'string') return null;
      
      // Eliminar espacios
      url = url.trim();
      
      // Agregar protocolo si no tiene
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
      }
      
      // Validar URL
      const urlObj = new URL(url);
      return urlObj.href;
    } catch (error) {
      console.error('URL inválida:', url);
      return null;
    }
  }

  // Extraer emails de una página específica
  async extractEmailsFromPage(url) {
    try {
      const response = await axios.get(url, {
        timeout: this.timeout,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });

      const $ = cheerio.load(response.data);
      const emails = new Set();

      // Buscar emails en el texto del HTML
      const htmlText = $.html();
      const matches = htmlText.match(this.emailRegex);
      
      if (matches) {
        matches.forEach(email => {
          if (this.isValidEmail(email)) {
            emails.add(email.toLowerCase());
          }
        });
      }

      // Buscar en atributos mailto
      $('a[href^="mailto:"]').each((index, element) => {
        const mailto = $(element).attr('href');
        const email = mailto.replace('mailto:', '').split('?')[0].trim();
        if (this.isValidEmail(email)) {
          emails.add(email.toLowerCase());
        }
      });

      return Array.from(emails);
    } catch (error) {
      // No lanzar error, solo retornar array vacío
      return [];
    }
  }

  // Validar si un email es válido y no es de prueba
  isValidEmail(email) {
    if (!email || typeof email !== 'string') return false;
    
    email = email.toLowerCase().trim();
    
    // Verificar formato básico
    if (!this.emailRegex.test(email)) return false;
    
    // Ignorar emails con dominios de prueba
    const domain = email.split('@')[1];
    if (this.ignoreDomains.includes(domain)) return false;
    
    // Ignorar emails que parecen de prueba
    if (email.includes('test') || email.includes('fake') || email.includes('example')) {
      return false;
    }
    
    // Ignorar emails sin dominio real
    if (!domain || domain.length < 3) return false;
    
    return true;
  }

  // Filtrar y ordenar emails por prioridad
  filterEmails(emails) {
    if (!emails || emails.length === 0) return [];
    
    // Eliminar duplicados (ya lo hace Set, pero por seguridad)
    const uniqueEmails = [...new Set(emails)];
    
    // Filtrar emails válidos
    const validEmails = uniqueEmails.filter(email => this.isValidEmail(email));
    
    // Ordenar por prioridad (prefijos importantes primero)
    return validEmails.sort((a, b) => {
      const aPrefix = a.split('@')[0];
      const bPrefix = b.split('@')[0];
      
      const aPriority = this.priorityPrefixes.findIndex(prefix => aPrefix.includes(prefix));
      const bPriority = this.priorityPrefixes.findIndex(prefix => bPrefix.includes(prefix));
      
      // Si ambos tienen prefijos de prioridad, ordenar por índice
      if (aPriority !== -1 && bPriority !== -1) {
        return aPriority - bPriority;
      }
      
      // Si solo uno tiene prefijo de prioridad, va primero
      if (aPriority !== -1) return -1;
      if (bPriority !== -1) return 1;
      
      // Si ninguno tiene prefijo de prioridad, mantener orden alfabético
      return a.localeCompare(b);
    });
  }

  // Extraer emails de múltiples URLs (para procesamiento en lote)
  async extractEmailsFromMultipleUrls(urls) {
    const results = {};
    
    for (const url of urls) {
      try {
        const emails = await this.extractEmails(url);
        results[url] = emails;
      } catch (error) {
        results[url] = [];
      }
    }
    
    return results;
  }
}

module.exports = new EmailScraperService();
