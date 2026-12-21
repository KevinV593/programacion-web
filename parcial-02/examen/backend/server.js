require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

const ESTADOS = ['programado', 'en_vuelo', 'aterrizado', 'cancelado'];

// ---------- Utilidades ----------
class AppError extends Error {
  constructor(status, mensaje, errores) {
    super(mensaje);
    this.status = status;
    this.errores = errores;
  }
}

// Permite usar async/await en las rutas y manda los errores al manejador central
const h = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Acepta "2026-12-22T07:00" o "2026-12-22 07:00:00" y devuelve "2026-12-22 07:00:00"
function normalizarFecha(valor) {
  const s = String(valor ?? '').trim().replace('T', ' ');
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(s)) return null;
  const completa = s.length === 16 ? `${s}:00` : s;
  return isNaN(new Date(completa.replace(' ', 'T')).getTime()) ? null : completa;
}

function validarVuelo(body) {
  const errores = [];
  const datos = {
    numero_vuelo: String(body.numero_vuelo ?? '').trim().toUpperCase(),
    aerolinea: String(body.aerolinea ?? '').trim(),
    origen: String(body.origen ?? '').trim().toUpperCase(),
    destino: String(body.destino ?? '').trim().toUpperCase(),
    fecha_salida: normalizarFecha(body.fecha_salida),
    fecha_llegada: normalizarFecha(body.fecha_llegada),
    estado: body.estado ? String(body.estado).trim() : 'programado',
    capacidad: Number(body.capacidad),
    precio_base: Number(body.precio_base)
  };

  if (!/^[A-Z]{2}\d{4}$/.test(datos.numero_vuelo))
    errores.push('numero_vuelo es obligatorio y debe tener el formato AA1234');
  if (!datos.aerolinea || datos.aerolinea.length > 60)
    errores.push('aerolinea es obligatoria y debe tener máximo 60 caracteres');
  if (!/^[A-Z]{3}$/.test(datos.origen))
    errores.push('origen es obligatorio y debe ser un código IATA de 3 letras');
  if (!/^[A-Z]{3}$/.test(datos.destino))
    errores.push('destino es obligatorio y debe ser un código IATA de 3 letras');
  if (datos.origen && datos.origen === datos.destino)
    errores.push('destino debe ser distinto de origen');
  if (!datos.fecha_salida)
    errores.push('fecha_salida es obligatoria y debe ser una fecha y hora válida');
  if (!datos.fecha_llegada)
    errores.push('fecha_llegada es obligatoria y debe ser una fecha y hora válida');
  if (datos.fecha_salida && datos.fecha_llegada && datos.fecha_llegada <= datos.fecha_salida)
    errores.push('fecha_llegada debe ser posterior a fecha_salida');
  if (!ESTADOS.includes(datos.estado))
    errores.push(`estado debe ser uno de: ${ESTADOS.join(', ')}`);
  if (!Number.isInteger(datos.capacidad) || datos.capacidad <= 0)
    errores.push('capacidad debe ser un número entero mayor que cero');
  if (body.precio_base === undefined || body.precio_base === '' || !Number.isFinite(datos.precio_base) || datos.precio_base < 0)
    errores.push('precio_base debe ser un número mayor o igual a cero');

  return { errores, datos };
}

function validarId(id) {
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) throw new AppError(400, 'El id debe ser un número entero positivo');
  return n;
}

async function verificarNumeroUnico(numero, idExcluir = 0) {
  const [filas] = await pool.query(
    'SELECT id FROM vuelos WHERE numero_vuelo = ? AND id <> ?',
    [numero, idExcluir]
  );
  if (filas.length) throw new AppError(409, `Ya existe un vuelo con el número ${numero}`);
}

// ---------- Rutas ----------
app.get('/api/health', (req, res) => res.json({ ok: true, mensaje: 'API de vuelos funcionando' }));

// Listar con filtros y paginación
app.get('/api/vuelos', h(async (req, res) => {
  const { origen, destino, estado, desde, hasta } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);

  const condiciones = [];
  const params = [];
  if (origen) { condiciones.push('origen = ?'); params.push(origen.toUpperCase()); }
  if (destino) { condiciones.push('destino = ?'); params.push(destino.toUpperCase()); }
  if (estado) {
    if (!ESTADOS.includes(estado)) throw new AppError(400, `estado debe ser uno de: ${ESTADOS.join(', ')}`);
    condiciones.push('estado = ?'); params.push(estado);
  }
  if (desde) { condiciones.push('fecha_salida >= ?'); params.push(`${desde} 00:00:00`); }
  if (hasta) { condiciones.push('fecha_salida <= ?'); params.push(`${hasta} 23:59:59`); }

  const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';

  const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM vuelos ${where}`, params);
  const [vuelos] = await pool.query(
    `SELECT * FROM vuelos ${where} ORDER BY fecha_salida ASC LIMIT ? OFFSET ?`,
    [...params, limit, (page - 1) * limit]
  );

  res.json({
    ok: true,
    data: vuelos,
    paginacion: { page, limit, total, totalPaginas: Math.ceil(total / limit) }
  });
}));

// Obtener uno
app.get('/api/vuelos/:id', h(async (req, res) => {
  const id = validarId(req.params.id);
  const [filas] = await pool.query('SELECT * FROM vuelos WHERE id = ?', [id]);
  if (!filas.length) throw new AppError(404, `No existe un vuelo con id ${id}`);
  res.json({ ok: true, data: filas[0] });
}));

// Crear
app.post('/api/vuelos', h(async (req, res) => {
  const { errores, datos } = validarVuelo(req.body || {});
  if (errores.length) throw new AppError(400, 'Datos inválidos', errores);
  await verificarNumeroUnico(datos.numero_vuelo);

  const [resultado] = await pool.query('INSERT INTO vuelos SET ?', [datos]);
  const [filas] = await pool.query('SELECT * FROM vuelos WHERE id = ?', [resultado.insertId]);
  res.status(201).json({ ok: true, mensaje: 'Vuelo creado correctamente', data: filas[0] });
}));

// Actualizar
app.put('/api/vuelos/:id', h(async (req, res) => {
  const id = validarId(req.params.id);
  const [existe] = await pool.query('SELECT id FROM vuelos WHERE id = ?', [id]);
  if (!existe.length) throw new AppError(404, `No existe un vuelo con id ${id}`);

  const { errores, datos } = validarVuelo(req.body || {});
  if (errores.length) throw new AppError(400, 'Datos inválidos', errores);
  await verificarNumeroUnico(datos.numero_vuelo, id);

  await pool.query('UPDATE vuelos SET ? WHERE id = ?', [datos, id]);
  const [filas] = await pool.query('SELECT * FROM vuelos WHERE id = ?', [id]);
  res.json({ ok: true, mensaje: 'Vuelo actualizado correctamente', data: filas[0] });
}));

// Eliminar
app.delete('/api/vuelos/:id', h(async (req, res) => {
  const id = validarId(req.params.id);
  const [resultado] = await pool.query('DELETE FROM vuelos WHERE id = ?', [id]);
  if (!resultado.affectedRows) throw new AppError(404, `No existe un vuelo con id ${id}`);
  res.json({ ok: true, mensaje: 'Vuelo eliminado correctamente' });
}));

// Estadísticas
app.get('/api/estadisticas', h(async (req, res) => {
  const [[resumen]] = await pool.query(`
    SELECT COUNT(*) AS total_vuelos,
           COALESCE(SUM(capacidad), 0) AS capacidad_total,
           COALESCE(ROUND(AVG(precio_base), 2), 0) AS precio_promedio,
           COALESCE(MIN(precio_base), 0) AS precio_minimo,
           COALESCE(MAX(precio_base), 0) AS precio_maximo
    FROM vuelos`);
  const [estados] = await pool.query('SELECT estado, COUNT(*) AS cantidad FROM vuelos GROUP BY estado');
  const [rutas] = await pool.query(`
    SELECT origen, destino, COUNT(*) AS cantidad
    FROM vuelos GROUP BY origen, destino
    ORDER BY cantidad DESC LIMIT 5`);

  const por_estado = Object.fromEntries(ESTADOS.map((e) => [e, 0]));
  estados.forEach((f) => { por_estado[f.estado] = f.cantidad; });

  res.json({
    ok: true,
    data: {
      total_vuelos: resumen.total_vuelos,
      capacidad_total: Number(resumen.capacidad_total),
      precio_promedio: Number(resumen.precio_promedio),
      precio_minimo: Number(resumen.precio_minimo),
      precio_maximo: Number(resumen.precio_maximo),
      por_estado,
      rutas_principales: rutas
    }
  });
}));

// ---------- Manejo de errores ----------
app.use((req, res, next) => next(new AppError(404, `Ruta no encontrada: ${req.method} ${req.originalUrl}`)));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed')
    return res.status(400).json({ ok: false, mensaje: 'El cuerpo de la petición no es un JSON válido' });
  if (err.code === 'ER_DUP_ENTRY')
    return res.status(409).json({ ok: false, mensaje: 'Ya existe un vuelo con ese numero_vuelo' });

  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({
    ok: false,
    mensaje: status === 500 ? 'Error interno del servidor' : err.message,
    ...(err.errores && { errores: err.errores })
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor escuchando en http://localhost:${PORT}`));