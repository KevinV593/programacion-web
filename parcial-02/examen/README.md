# ✈️ API de Registro de Vuelos

Aplicación web de tres capas (**FrontEnd + BackEnd + MySQL**) para administrar el catálogo de vuelos de una aerolínea regional. El backend expone una API REST con operaciones CRUD, validaciones y manejo centralizado de errores, y el frontend la consume con `fetch`.

## Tecnologías

| Capa | Tecnología |
|------|------------|
| FrontEnd | HTML5, CSS3, JavaScript (fetch) — servido con Nginx en Docker |
| BackEnd | Node.js 20, Express 4, mysql2 (pool de conexiones), dotenv, cors |
| Base de datos | MySQL 8.0 |
| Contenedores | Docker y Docker Compose |

## Estructura del proyecto

```
examen/
├── database/
│   └── schema.sql          # Crea vuelos_db, la tabla vuelos y 10 registros de prueba
├── backend/
│   ├── server.js           # Rutas, validaciones y manejo de errores
│   ├── db.js               # Pool de conexiones a MySQL
│   ├── package.json
│   ├── .env.example        # Plantilla de variables de entorno
│   ├── Dockerfile
│   └── .dockerignore
├── frontend/
│   ├── index.html
│   ├── estilos.css
│   └── app.js
├── docker-compose.yml
├── api.http                # Peticiones de prueba de todos los endpoints
└── README.md
```

## Instalación

### Opción 1: con Docker (recomendada)

Requisitos: Docker y Docker Compose.

```bash
git clone <URL_DEL_REPOSITORIO>
cd examen
cp backend/.env.example backend/.env    # edita la contraseña si lo deseas
docker compose up --build
```

| Servicio | URL |
|----------|-----|
| FrontEnd | http://localhost:8080 |
| API | http://localhost:3000/api/vuelos |
| MySQL | localhost:3306 |

La base de datos se crea automáticamente con `database/schema.sql` en el primer arranque. La API espera a que MySQL esté listo gracias al `healthcheck`.

- Detener: `docker compose down`
- Reiniciar la base de datos con los datos de prueba: `docker compose down -v` y luego `docker compose up --build`

> Si cambias `DB_PASSWORD` en `backend/.env`, cambia también `MYSQL_ROOT_PASSWORD` en `docker-compose.yml`.

### Opción 2: ejecución local

Requisitos: Node.js 18+ y MySQL 8.

```bash
# 1. Base de datos
mysql -u root -p < database/schema.sql

# 2. Backend
cd backend
npm install
cp .env.example .env      # completa tus credenciales
npm start                 # o: npm run dev (recarga automática)
```

3. Abre `frontend/index.html` en el navegador (o con Live Server).

## Variables de entorno

Archivo `backend/.env` (no se sube al repositorio; usa `.env.example` como plantilla):

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `PORT` | Puerto de la API | `3000` |
| `DB_HOST` | Host de MySQL (en Docker se sobrescribe con `db`) | `127.0.0.1` |
| `DB_PORT` | Puerto de MySQL | `3306` |
| `DB_USER` | Usuario de MySQL | `root` |
| `DB_PASSWORD` | Contraseña de MySQL | `root123` |
| `DB_NAME` | Nombre de la base de datos | `vuelos_db` |

## Modelo de datos: tabla `vuelos`

| Campo | Tipo | Regla |
|-------|------|-------|
| `id` | INT AUTO_INCREMENT | Clave primaria |
| `numero_vuelo` | VARCHAR(6) | Único, obligatorio, formato `AA1234` |
| `aerolinea` | VARCHAR(60) | Obligatorio |
| `origen` | CHAR(3) | Código IATA, obligatorio |
| `destino` | CHAR(3) | Código IATA, obligatorio, distinto de origen |
| `fecha_salida` | DATETIME | Obligatoria |
| `fecha_llegada` | DATETIME | Obligatoria, posterior a `fecha_salida` |
| `estado` | ENUM | `programado`, `en_vuelo`, `aterrizado`, `cancelado` |
| `capacidad` | INT | Mayor que cero |
| `precio_base` | DECIMAL(10,2) | Mayor o igual a cero |
| `creado_en` | DATETIME | Valor por defecto `CURRENT_TIMESTAMP` |

## Endpoints

URL base: `http://localhost:3000/api`

| Método | Ruta | Descripción | Respuesta OK |
|--------|------|-------------|--------------|
| GET | `/health` | Estado de la API | 200 |
| GET | `/vuelos` | Lista vuelos con filtros y paginación | 200 |
| GET | `/vuelos/:id` | Obtiene un vuelo | 200 |
| POST | `/vuelos` | Crea un vuelo | 201 |
| PUT | `/vuelos/:id` | Actualiza un vuelo | 200 |
| DELETE | `/vuelos/:id` | Elimina un vuelo | 200 |
| GET | `/estadisticas` | Resumen de los vuelos | 200 |

### Listar vuelos

Parámetros opcionales: `origen`, `destino`, `estado`, `desde` (AAAA-MM-DD), `hasta` (AAAA-MM-DD), `page` (por defecto 1), `limit` (por defecto 10, máximo 100). Los resultados se ordenan por `fecha_salida`.

```bash
curl "http://localhost:3000/api/vuelos?origen=UIO&destino=GYE&page=1&limit=10"
```

```json
{
  "ok": true,
  "data": [
    {
      "id": 1,
      "numero_vuelo": "LA1420",
      "aerolinea": "LATAM Airlines",
      "origen": "UIO",
      "destino": "GYE",
      "fecha_salida": "2026-12-22 07:00:00",
      "fecha_llegada": "2026-12-22 07:55:00",
      "estado": "programado",
      "capacidad": 174,
      "precio_base": "89.90",
      "creado_en": "2026-12-21 13:11:05"
    }
  ],
  "paginacion": { "page": 1, "limit": 10, "total": 1, "totalPaginas": 1 }
}
```

### Obtener un vuelo

```bash
curl http://localhost:3000/api/vuelos/1
```

### Crear un vuelo

```bash
curl -X POST http://localhost:3000/api/vuelos \
  -H "Content-Type: application/json" \
  -d '{
    "numero_vuelo": "LA9001",
    "aerolinea": "LATAM Airlines",
    "origen": "GYE",
    "destino": "UIO",
    "fecha_salida": "2026-12-28 08:00:00",
    "fecha_llegada": "2026-12-28 08:55:00",
    "estado": "programado",
    "capacidad": 174,
    "precio_base": 95.50
  }'
```

Respuesta `201 Created`:

```json
{ "ok": true, "mensaje": "Vuelo creado correctamente", "data": { "id": 11, "numero_vuelo": "LA9001", "...": "..." } }
```

### Actualizar un vuelo

```bash
curl -X PUT http://localhost:3000/api/vuelos/1 \
  -H "Content-Type: application/json" \
  -d '{
    "numero_vuelo": "LA1420",
    "aerolinea": "LATAM Airlines",
    "origen": "UIO",
    "destino": "GYE",
    "fecha_salida": "2026-12-22 07:00:00",
    "fecha_llegada": "2026-12-22 07:55:00",
    "estado": "en_vuelo",
    "capacidad": 174,
    "precio_base": 99.90
  }'
```

### Eliminar un vuelo

```bash
curl -X DELETE http://localhost:3000/api/vuelos/10
```

```json
{ "ok": true, "mensaje": "Vuelo eliminado correctamente" }
```

### Estadísticas

```bash
curl http://localhost:3000/api/estadisticas
```

```json
{
  "ok": true,
  "data": {
    "total_vuelos": 10,
    "capacidad_total": 1794,
    "precio_promedio": 302.89,
    "precio_minimo": 79.5,
    "precio_maximo": 890,
    "por_estado": { "programado": 6, "en_vuelo": 1, "aterrizado": 2, "cancelado": 1 },
    "rutas_principales": [{ "origen": "UIO", "destino": "GYE", "cantidad": 1 }]
  }
}
```

## Validaciones y manejo de errores

El servidor valida todos los datos antes de guardarlos: campos obligatorios, formato `AA1234`, códigos IATA de 3 letras, origen distinto de destino, llegada posterior a la salida, estado válido, capacidad entera mayor que 0, precio mayor o igual a 0 y unicidad de `numero_vuelo`.

Todos los errores responden con el mismo formato JSON:

```json
{
  "ok": false,
  "mensaje": "Datos inválidos",
  "errores": [
    "numero_vuelo es obligatorio y debe tener el formato AA1234",
    "destino debe ser distinto de origen"
  ]
}
```

| Código | Cuándo |
|--------|--------|
| 400 | Datos inválidos, id no numérico o JSON mal formado |
| 404 | El vuelo o la ruta no existe |
| 409 | `numero_vuelo` duplicado |
| 500 | Error interno del servidor |

## Pruebas de la API

El archivo `api.http` contiene peticiones para todos los endpoints, incluidos los casos de error. Se ejecuta desde VS Code con la extensión **REST Client** (botón *Send Request* sobre cada petición).

## Funcionalidades del FrontEnd

- Tabla de vuelos ordenada por fecha de salida, con paginación.
- Formulario de registro y edición con validación en el cliente.
- Buscador con filtros por origen, destino, estado y rango de fechas.
- Confirmación antes de eliminar y mensajes de éxito o error.
- Diseño responsivo e indicador de carga (spinner).
