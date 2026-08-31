# LeadFinder Ecuador 🇪🇨

Plataforma web para búsqueda de empresas en Ecuador y extracción de información pública de contacto. Utiliza OpenStreetMap y Overpass API para encontrar empresas y extrae correos electrónicos de sus sitios web oficiales.

## 🎯 Objetivo

LeadFinder Ecuador es una herramienta diseñada para investigación comercial legítima que permite:

- Buscar empresas por categoría y ciudad en Ecuador
- Extraer datos públicos de OpenStreetMap/Overpass (nombre, dirección, teléfono, web)
- Visitar sitios web oficiales y extraer correos electrónicos de contacto
- Organizar y exportar la información en archivos Excel

## ⚠️ Importante

Este sistema trabaja **exclusivamente** con información pública disponible en:
- OpenStreetMap (Overpass API)
- Nominatim API
- Sitios web oficiales de las empresas

**100% GRATIS - Sin API Keys de pago**

**NO implementa:**
- Envío masivo de correos
- Automatización de spam
- Extracción de datos privados
- Evasión de captchas o restricciones

## 🛠️ Tecnologías

### Backend
- Node.js
- Express
- SQLite
- Axios
- Cheerio
- ExcelJS
- dotenv
- CORS

### Frontend
- React 18
- Vite
- Axios
- CSS moderno responsive

## 📁 Estructura del Proyecto

```
leadfinder-ecuador/
├── backend/
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── db.js
│   │   ├── routes/
│   │   │   └── companyRoutes.js
│   │   ├── services/
│   │   │   ├── overpassService.js
│   │   │   ├── emailScraperService.js
│   │   │   └── excelService.js
│   │   └── controllers/
│   │       └── companyController.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── main.jsx
    │   ├── api/
    │   │   └── companyApi.js
    │   ├── components/
    │   │   ├── SearchForm.jsx
    │   │   ├── StatsCards.jsx
    │   │   └── CompanyTable.jsx
    │   └── styles/
    │       └── app.css
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## 🚀 Instalación y Configuración

### 1. Requisitos Previos

- Node.js (v18 o superior)
- npm o yarn

**No requiere API Keys ni configuración de servicios externos**

### 2. Configurar Backend

```bash
# Navegar al directorio del backend
cd leadfinder-ecuador/backend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
```

El archivo `.env` solo necesita el puerto:

```env
PORT=4000
```

**No se requiere configuración de API Keys**

### 3. Configurar Frontend

```bash
# Navegar al directorio del frontend
cd leadfinder-ecuador/frontend

# Instalar dependencias
npm install
```

## ▶️ Ejecutar la Aplicación

### Iniciar Backend

```bash
cd leadfinder-ecuador/backend
npm start
```

El backend estará disponible en: `http://localhost:4000`

### Iniciar Frontend

```bash
cd leadfinder-ecuador/frontend
npm run dev
```

El frontend estará disponible en: `http://localhost:5173`

### Modo Desarrollo (con auto-reload)

Para el backend con nodemon:

```bash
cd leadfinder-ecuador/backend
npm run dev
```

## 📡 API Endpoints

### Buscar Empresas
```
POST /api/companies/search
Body: {
  "query": "restaurantes",
  "city": "Quito",
  "limit": 25
}
```

### Obtener Todas las Empresas
```
GET /api/companies
Query Params: ?city=Quito&category=restaurante
```

### Obtener Estadísticas
```
GET /api/companies/stats
```

### Exportar Excel
```
GET /api/companies/export
Query Params: ?city=Quito&category=restaurante
```

### Descargar Excel
```
GET /api/companies/download/:filename
```

### Eliminar Empresa
```
DELETE /api/companies/:id
```

## 🎨 Características del Frontend

- **Dashboard con estadísticas**: Total de empresas, con/sin email, última búsqueda
- **Formulario de búsqueda**: Por categoría, ciudad y límite de resultados
- **Tabla de resultados**: Con toda la información de las empresas
- **Exportación a Excel**: Con un clic descarga un archivo Excel formateado
- **Diseño responsive**: Funciona en desktop, tablet y móvil
- **Loading states**: Indicadores visuales durante las búsquedas
- **Manejo de errores**: Mensajes claros cuando algo falla

## 📊 Base de Datos SQLite

La base de datos se crea automáticamente en `backend/database.sqlite` con la tabla `companies`:

```sql
CREATE TABLE companies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT,
  city TEXT,
  address TEXT,
  phone TEXT,
  website TEXT,
  emails TEXT,
  rating REAL,
  place_id TEXT UNIQUE,
  source TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

## 🔍 Funcionamiento del Scraper de Emails

El servicio `emailScraperService.js`:

1. **Sanitiza URLs**: Valida y normaliza las URLs
2. **Busca emails en la página principal**: Usando regex para encontrar patrones de email
3. **Explora páginas de contacto**: Busca en `/contacto`, `/contact`, `/nosotros`, etc.
4. **Prioriza emails importantes**: info@, contacto@, ventas@, etc.
5. **Filtra emails inválidos**: Ignora dominios de prueba, emails falsos
6. **Elimina duplicados**: Usa Set para evitar emails repetidos
7. **Maneja errores**: No interrumpe el flujo si un sitio falla
8. **Timeout**: 10 segundos por página para no quedar colgado

## 📝 Ejemplo de Uso

1. Abre el frontend en `http://localhost:5173`
2. En el formulario de búsqueda:
   - Query: "restaurantes"
   - Ciudad: "Quito"
   - Resultados: 25
3. Click en "Buscar Empresas"
4. El sistema buscará en OpenStreetMap/Overpass y extraerá emails
5. Los resultados aparecerán en la tabla
6. Puedes exportar a Excel con el botón "Exportar Excel"

## 🔐 Consideraciones de Seguridad

- No incluir `.env` en el repositorio
- El scraper respeta los tiempos de espera y timeouts
- Solo extrae información pública
- OpenStreetMap y Overpass API son gratuitas y no requieren autenticación
- Respeta las políticas de uso de OpenStreetMap (rate limiting)

## 📄 Licencia

Este proyecto es para fines educativos y de investigación comercial legítima. El uso es responsabilidad del usuario y debe cumplir con las leyes y regulaciones locales.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:
1. Fork el proyecto
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

## 📞 Soporte

Para problemas o preguntas:
- Revisa la documentación
- Asegúrate de que el backend esté corriendo en el puerto 4000
- Verifica que el frontend esté corriendo en el puerto 5173
- OpenStreetMap/Overpass API puede tener rate limiting, espera entre búsquedas

## ⚡ Tips de Desarrollo

- Usa `npm run dev` en el backend para auto-reload con cambios
- El frontend de Vite tiene hot module replacement
- La base de datos SQLite se crea automáticamente
- Los archivos Excel exportados se guardan en `backend/exports/`
- Puedes limpiar la base de datos eliminando `database.sqlite`

## 🎯 Próximas Mejoras (Opcionales)

- [ ] Autenticación de usuarios
- [ ] Historial de búsquedas por usuario
- [ ] Filtros avanzados en la tabla
- [ ] Gráficos de estadísticas
- [ ] Exportación a CSV
- [ ] Integración con más fuentes de datos empresariales
- [ ] Sistema de colas para procesamiento en lote
- [ ] Cache de resultados de OpenStreetMap
- [ ] Búsqueda por coordenadas geográficas
