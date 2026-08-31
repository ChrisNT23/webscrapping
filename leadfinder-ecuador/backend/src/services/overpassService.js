const axios = require('axios');
const categoryMapper = require('./categoryMapper');

const QUITO_TEST_BBOX = {
  south: -0.35,
  west: -78.65,
  north: -0.05,
  east: -78.35
};

class OverpassService {
  constructor() {
    this.overpassUrls = [
      'https://overpass-api.de/api/interpreter',
      'https://overpass.kumi.systems/api/interpreter'
    ];
    this.nominatimUrl = 'https://nominatim.openstreetmap.org/search';
    this.bboxDelta = 0.15;
  }

  async getCityCoordinates(city) {
    const mainCities = {
      quito: { lat: -0.1807, lon: -78.4678, bbox: [-0.35, -78.65, -0.05, -78.35] },
      guayaquil: { lat: -2.17, lon: -79.9167, bbox: [-2.32, -80.07, -2.02, -79.77] },
      cuenca: { lat: -2.9, lon: -79.0, bbox: [-3.05, -79.15, -2.75, -78.85] },
      ambato: { lat: -1.2438, lon: -78.6229, bbox: [-1.39, -78.77, -1.09, -78.47] },
      portoviejo: { lat: -1.0546, lon: -80.4544, bbox: [-1.20, -80.60, -0.90, -80.30] },
      machala: { lat: -3.2581, lon: -79.9587, bbox: [-3.41, -80.11, -3.11, -79.81] },
      loja: { lat: -4.0, lon: -79.2, bbox: [-4.15, -79.35, -3.85, -79.05] },
      riobamba: { lat: -1.674, lon: -78.6552, bbox: [-1.82, -78.80, -1.52, -78.50] },
      manta: { lat: -0.95, lon: -80.7333, bbox: [-1.10, -80.88, -0.80, -80.58] },
      esmeraldas: { lat: 0.9667, lon: -79.65, bbox: [0.82, -79.80, 1.12, -79.50] }
    };

    const cityLower = city.toLowerCase().trim();

    try {
      const response = await axios.get(this.nominatimUrl, {
        params: {
          q: `${city}, Ecuador`,
          format: 'json',
          limit: 1,
          countrycodes: 'ec'
        },
        headers: {
          'User-Agent': 'LeadFinder-Ecuador/1.0 (contact@leadfinder.ec)'
        },
        timeout: 10000
      });

      if (response.data && response.data.length > 0) {
        const location = response.data[0];
        return {
          lat: parseFloat(location.lat),
          lon: parseFloat(location.lon),
          boundingbox: location.boundingbox
        };
      }
    } catch (error) {
      console.warn(`[Nominatim] Error obteniendo coordenadas para ${city}, intentando fallback local:`, error.message);
    }

    if (mainCities[cityLower]) {
      console.log(`[Nominatim] Usando coordenadas fallback local para: ${city}`);
      return mainCities[cityLower];
    }

    throw new Error(`Ciudad no encontrada y sin fallback local para: ${city}`);
  }

  buildBbox(cityCoords) {
    // If city has a predefined bbox, use it
    if (cityCoords.bbox) {
      return {
        south: cityCoords.bbox[0],
        west: cityCoords.bbox[1],
        north: cityCoords.bbox[2],
        east: cityCoords.bbox[3]
      };
    }

    // If city has boundingbox from Nominatim, use it
    // Nominatim returns boundingbox as [south, north, west, east]
    if (cityCoords.boundingbox) {
      return {
        south: parseFloat(cityCoords.boundingbox[0]),
        west: parseFloat(cityCoords.boundingbox[2]),
        north: parseFloat(cityCoords.boundingbox[1]),
        east: parseFloat(cityCoords.boundingbox[3])
      };
    }

    // Otherwise create a bounding box around the city center
    return {
      south: cityCoords.lat - this.bboxDelta,
      west: cityCoords.lon - this.bboxDelta,
      north: cityCoords.lat + this.bboxDelta,
      east: cityCoords.lon + this.bboxDelta
    };
  }

  buildTagSelector(tag) {
    if (tag.value === '*') {
      return `["${tag.key}"]`;
    }
    return `["${tag.key}"="${tag.value}"]`;
  }

  buildOverpassQuery(tags, bbox) {
    const bboxStr = `(${bbox.south},${bbox.west},${bbox.north},${bbox.east})`;
    const elementTypes = ['node', 'way', 'relation'];
    const selectors = [];

    for (const tag of tags) {
      const tagSelector = this.buildTagSelector(tag);
      for (const elementType of elementTypes) {
        selectors.push(`  ${elementType}${tagSelector}${bboxStr};`);
      }
    }

    return `[out:json][timeout:60];
(
${selectors.join('\n')}
);
out center tags;`;
  }

  async executeOverpassQuery(overpassQuery) {
    let lastError;

    for (const overpassUrl of this.overpassUrls) {
      for (let attempt = 1; attempt <= 2; attempt += 1) {
        try {
          const response = await axios.post(
            overpassUrl,
            `data=${encodeURIComponent(overpassQuery)}`,
            {
              headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'User-Agent': 'LeadFinder-Ecuador/1.0 (contact@leadfinder.ec)'
              },
              timeout: 90000
            }
          );

          console.log(`[Overpass] Respuesta OK desde ${overpassUrl} (intento ${attempt})`);
          return response.data?.elements || [];
        } catch (error) {
          lastError = error;
          console.error(
            `[Overpass] Error en ${overpassUrl} (intento ${attempt}):`,
            error.response?.status || error.message
          );
        }
      }
    }

    throw lastError;
  }

  async searchPlaces(category, city, limit = 25) {
    console.log('[Overpass] Ciudad recibida:', city);
    console.log('[Overpass] Categoría recibida:', category);

    const tags = categoryMapper.getTags(category);
    console.log('[Overpass] Tags usados:', categoryMapper.formatTags(tags));

    const cityCoords = await this.getCityCoordinates(city);
    const bbox = this.buildBbox(cityCoords);
    const overpassQuery = this.buildOverpassQuery(tags, bbox);

    console.log('[Overpass] Query Overpass generada:\n', overpassQuery);

    const elements = await this.executeOverpassQuery(overpassQuery);
    console.log('[Overpass] Cantidad de resultados recibidos:', elements.length);

    const places = elements
      .map((element) => this.parseOverpassElement(element, city))
      .filter((place) => place.name && place.name !== 'Sin nombre');

    const uniqueResults = this.removeDuplicates(places);

    // Limit results but keep all if limit is high
    const finalResults = uniqueResults.slice(0, limit);

    console.log('[Overpass] Resultados únicos después de filtrado:', finalResults.length);

    return finalResults;
  }

  async testQuitoRestaurants() {
    const tags = categoryMapper.getTags('restaurantes');
    const overpassQuery = this.buildOverpassQuery(tags, QUITO_TEST_BBOX);

    console.log('[Overpass Test] Query de prueba Quito restaurantes:\n', overpassQuery);

    const elements = await this.executeOverpassQuery(overpassQuery);
    const places = elements
      .map((element) => this.parseOverpassElement(element, 'Quito'))
      .filter((place) => place.name && place.name !== 'Sin nombre');

    const uniqueResults = this.removeDuplicates(places);

    return {
      bbox: QUITO_TEST_BBOX,
      tags: categoryMapper.formatTags(tags),
      query: overpassQuery,
      rawCount: elements.length,
      uniqueCount: uniqueResults.length,
      sample: uniqueResults.slice(0, 10)
    };
  }

  parseOverpassElement(element, city) {
    const tags = element.tags || {};
    const lat = element.lat || element.center?.lat;
    const lon = element.lon || element.center?.lon;

    return {
      name: tags.name || tags.brand || 'Sin nombre',
      address: this.formatAddress(tags, city),
      city: tags['addr:city'] || city,
      phone: tags.phone || tags['contact:phone'] || '',
      website: tags.website || tags['contact:website'] || tags.url || '',
      email: tags.email || tags['contact:email'] || '',
      rating: 0,
      types: this.getTypes(tags),
      place_id: `osm_${element.type}_${element.id}`,
      coordinates: {
        lat: lat || 0,
        lon: lon || 0
      },
      raw_tags: tags
    };
  }

  formatAddress(tags, city) {
    const parts = [];

    if (tags['addr:street']) {
      const street = tags['addr:housenumber']
        ? `${tags['addr:street']} ${tags['addr:housenumber']}`
        : tags['addr:street'];
      parts.push(street);
    } else if (tags['addr:housenumber']) {
      parts.push(tags['addr:housenumber']);
    }

    if (tags['addr:city']) {
      parts.push(tags['addr:city']);
    } else if (city) {
      parts.push(city);
    }

    if (tags['addr:postcode']) {
      parts.push(tags['addr:postcode']);
    }

    return parts.length > 0 ? parts.join(', ') : 'Dirección no disponible';
  }

  getTypes(tags) {
    const types = [];

    if (tags.amenity) types.push(tags.amenity);
    if (tags.shop) types.push(tags.shop);
    if (tags.tourism) types.push(tags.tourism);
    if (tags.craft) types.push(tags.craft);
    if (tags.office) types.push(tags.office);
    if (tags.healthcare) types.push(tags.healthcare);
    if (tags.industrial) types.push(tags.industrial);

    return types.length > 0 ? types : ['general'];
  }

  removeDuplicates(places) {
    const seen = new Set();
    return places.filter((place) => {
      const key = `${place.name.toLowerCase().trim()}|${place.coordinates.lat}|${place.coordinates.lon}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  getCategory(types) {
    if (!types || types.length === 0) return 'General';

    const type = types[0];

    const categoryMap = {
      restaurant: 'Restaurante',
      fast_food: 'Comida Rápida',
      cafe: 'Café',
      bar: 'Bar',
      pub: 'Bar',
      bakery: 'Panadería',
      supermarket: 'Supermercado',
      convenience: 'Tienda',
      pharmacy: 'Farmacia',
      chemist: 'Farmacia',
      hospital: 'Hospital',
      clinic: 'Clínica',
      school: 'Colegio',
      university: 'Universidad',
      college: 'Universidad',
      bank: 'Banco',
      hotel: 'Hotel',
      hostel: 'Hostal',
      guest_house: 'Hostal',
      hardware: 'Ferretería',
      builder: 'Constructora',
      construction: 'Construcción',
      lawyer: 'Abogado',
      accountant: 'Contador',
      consulting: 'Consultora',
      estate_agent: 'Inmobiliaria',
      computer: 'Tecnología',
      it: 'Tecnología',
      company: 'Empresa'
    };

    return categoryMap[type] || type.charAt(0).toUpperCase() + type.slice(1);
  }
}

module.exports = new OverpassService();