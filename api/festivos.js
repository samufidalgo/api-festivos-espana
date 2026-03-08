/**
 * API REST Festivos España - Vercel Serverless
 * Nacionales: API oficial Nager (date.nager.at) - PublicHolidays/{year}/ES
 * Regionales: datos hardcodeados por comunidad autónoma
 * GET /api/festivos?year=2026
 * GET /api/festivos?year=2026&comunidad=madrid
 */

const NAGER_API = 'https://date.nager.at/api/v3/PublicHolidays';

const COMUNIDADES_VALIDAS = [
  'madrid', 'cataluna', 'andalucia', 'valencia', 'galicia', 'euskadi',
  'castilla-la-mancha', 'castilla-leon', 'aragon', 'asturias', 'cantabria',
  'rioja', 'murcia', 'navarra', 'extremadura', 'baleares', 'canarias',
  'ceuta', 'melilla'
];

// Festivos regionales por comunidad: día y mes (válidos para cualquier año)
const FESTIVOS_REGIONALES = {
  madrid: [
    { dia: 2, mes: 5, nombre: 'Fiesta de la Comunidad de Madrid' }
  ],
  cataluna: [
    { dia: 11, mes: 9, nombre: 'La Diada' },
    { dia: 26, mes: 12, nombre: 'San Esteban' }
  ],
  andalucia: [
    { dia: 28, mes: 2, nombre: 'Día de Andalucía' }
  ],
  valencia: [
    { dia: 9, mes: 10, nombre: 'Día de la Comunidad Valenciana' }
  ],
  galicia: [
    { dia: 25, mes: 7, nombre: 'Día Nacional de Galicia (Santiago Apóstol)' }
  ],
  euskadi: [
    { dia: 25, mes: 7, nombre: 'Día del País Vasco' }
  ],
  'castilla-la-mancha': [
    { dia: 2, mes: 6, nombre: 'Día de Castilla-La Mancha' }
  ],
  'castilla-leon': [
    { dia: 23, mes: 4, nombre: 'Día de Castilla y León' }
  ],
  aragon: [
    { dia: 23, mes: 4, nombre: 'Día de Aragón (San Jorge)' }
  ],
  asturias: [
    { dia: 8, mes: 9, nombre: 'Día de Asturias' }
  ],
  cantabria: [
    { dia: 28, mes: 7, nombre: 'Día de las Instituciones de Cantabria' }
  ],
  rioja: [
    { dia: 9, mes: 6, nombre: 'Día de La Rioja' }
  ],
  murcia: [
    { dia: 9, mes: 6, nombre: 'Día de la Región de Murcia' }
  ],
  navarra: [
    { dia: 25, mes: 7, nombre: 'Santiago Apóstol' }
  ],
  extremadura: [
    { dia: 8, mes: 9, nombre: 'Día de Extremadura' }
  ],
  baleares: [
    { dia: 26, mes: 12, nombre: 'San Esteban' },
    { dia: 31, mes: 12, nombre: 'San Silvestre' }
  ],
  canarias: [
    { dia: 30, mes: 5, nombre: 'Día de Canarias' }
  ],
  ceuta: [
    { dia: 2, mes: 9, nombre: 'Día de Ceuta' }
  ],
  melilla: [
    { dia: 17, mes: 9, nombre: 'Día de Melilla' }
  ]
};

function buildFecha(año, mes, dia) {
  const m = String(mes).padStart(2, '0');
  const d = String(dia).padStart(2, '0');
  return `${año}-${m}-${d}`;
}

function regionalesParaAño(comunidad, año) {
  const list = FESTIVOS_REGIONALES[comunidad];
  if (!list) return [];
  return list.map(({ dia, mes, nombre }) => ({
    fecha: buildFecha(año, mes, dia),
    nombre,
    tipo: 'regional'
  }));
}

async function obtenerFestivosNacionales(año) {
  const url = `${NAGER_API}/${año}/ES`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Nager API error: ${res.status}`);
  }
  const data = await res.json();
  return data
    .filter((h) => h.global === true)
    .map((h) => ({
      fecha: h.date,
      nombre: h.localName,
      tipo: 'nacional'
    }));
}

function ordenarPorFecha(festivos) {
  return [...festivos].sort((a, b) => a.fecha.localeCompare(b.fecha));
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Método no permitido. Use GET.' });
    return;
  }

  const year = req.query.year ? parseInt(req.query.year, 10) : null;
  const comunidad = (req.query.comunidad || '').toLowerCase().trim();

  if (!year || isNaN(year)) {
    res.status(400).json({
      error: 'Parámetro "year" requerido y debe ser un año válido (ej: 2025, 2026).'
    });
    return;
  }

  if (comunidad && !COMUNIDADES_VALIDAS.includes(comunidad)) {
    res.status(400).json({
      error: 'Comunidad no válida.',
      comunidades_validas: COMUNIDADES_VALIDAS
    });
    return;
  }

  let nacionales;
  try {
    nacionales = await obtenerFestivosNacionales(year);
  } catch (err) {
    res.status(502).json({
      error: 'No se pudieron obtener los festivos nacionales. Servicio externo no disponible.',
      detalle: err.message
    });
    return;
  }

  let festivos = [...nacionales];

  if (comunidad && FESTIVOS_REGIONALES[comunidad]) {
    festivos = festivos.concat(regionalesParaAño(comunidad, year));
  }

  festivos = ordenarPorFecha(festivos);

  const respuesta = {
    year,
    ...(comunidad && { comunidad }),
    festivos
  };

  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.status(200).json(respuesta);
};
