# API Festivos España

API REST en Vercel que devuelve los festivos nacionales y autonómicos de España.

- **Festivos nacionales:** obtenidos automáticamente de la API pública [Nager (date.nager.at)](https://date.nager.at/api/v3/PublicHolidays/{year}/ES).
- **Festivos regionales:** datos hardcodeados por comunidad autónoma (cualquier año).

## Endpoints

### Solo festivos nacionales
```
GET /api/festivos?year=2026
```

### Festivos nacionales + comunidad autónoma
```
GET /api/festivos?year=2026&comunidad=madrid
```

**Comunidades válidas:** madrid, cataluna, andalucia, valencia, galicia, euskadi, castilla-la-mancha, castilla-leon, aragon, asturias, cantabria, rioja, murcia, navarra, extremadura, baleares, canarias, ceuta, melilla

## Respuesta

```json
{
  "year": 2026,
  "comunidad": "madrid",
  "festivos": [
    {"fecha": "2026-01-01", "nombre": "Año Nuevo", "tipo": "nacional"},
    {"fecha": "2026-05-02", "nombre": "Fiesta de la Comunidad de Madrid", "tipo": "regional"}
  ]
}
```

(Si no se envía `comunidad`, la respuesta no incluye el campo `comunidad` y solo se devuelven festivos nacionales.)

## Despliegue en Vercel

1. Instala Vercel CLI: `npm i -g vercel`
2. En la raíz del proyecto: `vercel`
3. Sigue los pasos (login si hace falta) y despliega.

O conecta el repositorio en [vercel.com](https://vercel.com) para despliegues automáticos.

## Probar en local

```bash
npx vercel dev
```

Luego: `http://localhost:3000/api/festivos?year=2026&comunidad=madrid`
