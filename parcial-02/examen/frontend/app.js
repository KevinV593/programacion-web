const API_URL = 'http://localhost:3000/api/vuelos';
const LIMITE = 10;
const ESTADOS = ['programado', 'en_vuelo', 'aterrizado', 'cancelado'];
const CAMPOS = ['numero_vuelo', 'aerolinea', 'origen', 'destino', 'fecha_salida',
                'fecha_llegada', 'estado', 'capacidad', 'precio_base'];

let paginaActual = 1;
let filtros = {};

const $ = (id) => document.getElementById(id);
const form = $('form-vuelo');
const formFiltros = $('form-filtros');

// ---------- Utilidades ----------
function mostrarCargando(activo) {
  $('cargando').hidden = !activo;
}

let toastTimer;
function mostrarMensaje(texto, tipo = 'exito') {
  const toast = $('toast');
  toast.textContent = texto;
  toast.className = `toast ${tipo}`;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.hidden = true), 4000);
}

function escapar(texto) {
  const div = document.createElement('div');
  div.textContent = texto ?? '';
  return div.innerHTML;
}

const formatoFecha = (f) => (f ? f.slice(0, 16) : '');
const aInputFecha = (f) => (f ? f.slice(0, 16).replace(' ', 'T') : '');

async function peticion(url, opciones = {}) {
  let res;
  try {
    res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...opciones });
  } catch {
    throw new Error('No se pudo conectar con la API. ¿Está encendido el servidor?');
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(json.mensaje || `Error ${res.status}`);
    error.errores = json.errores;
    throw error;
  }
  return json;
}

// ---------- Listado ----------
async function cargarVuelos() {
  mostrarCargando(true);
  try {
    const params = new URLSearchParams({ page: paginaActual, limit: LIMITE });
    Object.entries(filtros).forEach(([clave, valor]) => { if (valor) params.append(clave, valor); });
    const { data, paginacion } = await peticion(`${API_URL}?${params}`);
    renderTabla(data);
    renderPaginacion(paginacion);
  } catch (error) {
    renderTabla([]);
    mostrarMensaje(error.message, 'error');
  } finally {
    mostrarCargando(false);
  }
}

function renderTabla(vuelos) {
  const tbody = $('tbody');
  if (!vuelos.length) {
    tbody.innerHTML = '<tr><td colspan="9" class="vacio">No se encontraron vuelos</td></tr>';
    return;
  }
  tbody.innerHTML = vuelos.map((v) => `
    <tr>
      <td><strong>${escapar(v.numero_vuelo)}</strong></td>
      <td>${escapar(v.aerolinea)}</td>
      <td>${escapar(v.origen)} → ${escapar(v.destino)}</td>
      <td>${formatoFecha(v.fecha_salida)}</td>
      <td>${formatoFecha(v.fecha_llegada)}</td>
      <td><span class="badge ${v.estado}">${v.estado.replace('_', ' ')}</span></td>
      <td>${v.capacidad}</td>
      <td>$${Number(v.precio_base).toFixed(2)}</td>
      <td>
        <button class="btn chico" data-accion="editar" data-id="${v.id}">Editar</button>
        <button class="btn chico peligro" data-accion="eliminar" data-id="${v.id}"
                data-numero="${escapar(v.numero_vuelo)}">Eliminar</button>
      </td>
    </tr>`).join('');
}

function renderPaginacion(p) {
  const totalPaginas = Math.max(p.totalPaginas, 1);
  $('info-pagina').textContent = `Página ${p.page} de ${totalPaginas} (${p.total} vuelos)`;
  $('btn-anterior').disabled = p.page <= 1;
  $('btn-siguiente').disabled = p.page >= totalPaginas;
}

// ---------- Formulario ----------
function leerFormulario() {
  const datos = {};
  CAMPOS.forEach((c) => (datos[c] = $(c).value.trim()));
  return datos;
}

function validarCliente(d) {
  const e = {};
  if (!/^[A-Z]{2}\d{4}$/.test(d.numero_vuelo)) e.numero_vuelo = 'Formato AA1234 (2 letras y 4 números)';
  if (!d.aerolinea) e.aerolinea = 'La aerolínea es obligatoria';
  else if (d.aerolinea.length > 60) e.aerolinea = 'Máximo 60 caracteres';
  if (!/^[A-Z]{3}$/.test(d.origen)) e.origen = 'Código IATA de 3 letras';
  if (!/^[A-Z]{3}$/.test(d.destino)) e.destino = 'Código IATA de 3 letras';
  else if (d.origen === d.destino) e.destino = 'Debe ser distinto del origen';
  if (!d.fecha_salida) e.fecha_salida = 'La fecha de salida es obligatoria';
  if (!d.fecha_llegada) e.fecha_llegada = 'La fecha de llegada es obligatoria';
  else if (d.fecha_salida && d.fecha_llegada <= d.fecha_salida) e.fecha_llegada = 'Debe ser posterior a la salida';
  if (!ESTADOS.includes(d.estado)) e.estado = 'Estado inválido';
  const cap = Number(d.capacidad);
  if (d.capacidad === '' || !Number.isInteger(cap) || cap <= 0) e.capacidad = 'Número entero mayor que 0';
  const precio = Number(d.precio_base);
  if (d.precio_base === '' || !Number.isFinite(precio) || precio < 0) e.precio_base = 'Debe ser mayor o igual a 0';
  return e;
}

function mostrarErrores(errores) {
  CAMPOS.forEach((c) => {
    $(c).classList.toggle('invalido', Boolean(errores[c]));
    document.querySelector(`.error[data-for="${c}"]`).textContent = errores[c] || '';
  });
}

function resetFormulario() {
  form.reset();
  $('id').value = '';
  $('form-titulo').textContent = 'Registrar vuelo';
  $('btn-guardar').textContent = 'Guardar';
  $('btn-cancelar').hidden = true;
  mostrarErrores({});
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const datos = leerFormulario();
  const errores = validarCliente(datos);
  mostrarErrores(errores);
  if (Object.keys(errores).length) {
    mostrarMensaje('Revisa los campos marcados en rojo', 'error');
    return;
  }

  const id = $('id').value;
  const cuerpo = { ...datos, capacidad: Number(datos.capacidad), precio_base: Number(datos.precio_base) };

  $('btn-guardar').disabled = true;
  mostrarCargando(true);
  try {
    const r = await peticion(id ? `${API_URL}/${id}` : API_URL, {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(cuerpo)
    });
    mostrarMensaje(r.mensaje);
    resetFormulario();
    await cargarVuelos();
  } catch (error) {
    mostrarMensaje(error.errores ? error.errores.join(' · ') : error.message, 'error');
  } finally {
    $('btn-guardar').disabled = false;
    mostrarCargando(false);
  }
});

$('btn-cancelar').addEventListener('click', resetFormulario);

// ---------- Editar y eliminar ----------
async function editarVuelo(id) {
  mostrarCargando(true);
  try {
    const { data: v } = await peticion(`${API_URL}/${id}`);
    $('id').value = v.id;
    CAMPOS.forEach((c) => ($(c).value = c.startsWith('fecha') ? aInputFecha(v[c]) : v[c]));
    $('form-titulo').textContent = `Editar vuelo ${v.numero_vuelo}`;
    $('btn-guardar').textContent = 'Actualizar';
    $('btn-cancelar').hidden = false;
    mostrarErrores({});
    form.scrollIntoView({ behavior: 'smooth' });
  } catch (error) {
    mostrarMensaje(error.message, 'error');
  } finally {
    mostrarCargando(false);
  }
}

async function eliminarVuelo(id, numero) {
  if (!confirm(`¿Seguro que deseas eliminar el vuelo ${numero}? Esta acción no se puede deshacer.`)) return;
  mostrarCargando(true);
  try {
    const r = await peticion(`${API_URL}/${id}`, { method: 'DELETE' });
    mostrarMensaje(r.mensaje);
    if ($('tbody').rows.length === 1 && paginaActual > 1) paginaActual--;
    if ($('id').value === String(id)) resetFormulario();
    await cargarVuelos();
  } catch (error) {
    mostrarMensaje(error.message, 'error');
  } finally {
    mostrarCargando(false);
  }
}

$('tbody').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-accion]');
  if (!btn) return;
  if (btn.dataset.accion === 'editar') editarVuelo(btn.dataset.id);
  if (btn.dataset.accion === 'eliminar') eliminarVuelo(btn.dataset.id, btn.dataset.numero);
});

// ---------- Filtros y paginación ----------
formFiltros.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = {
    origen: $('f-origen').value.trim(),
    destino: $('f-destino').value.trim(),
    estado: $('f-estado').value,
    desde: $('f-desde').value,
    hasta: $('f-hasta').value
  };
  if (f.desde && f.hasta && f.desde > f.hasta) {
    mostrarMensaje('La fecha "desde" no puede ser mayor que "hasta"', 'error');
    return;
  }
  filtros = f;
  paginaActual = 1;
  cargarVuelos();
});

formFiltros.addEventListener('reset', () => {
  filtros = {};
  paginaActual = 1;
  cargarVuelos();
});

$('btn-anterior').addEventListener('click', () => { paginaActual--; cargarVuelos(); });
$('btn-siguiente').addEventListener('click', () => { paginaActual++; cargarVuelos(); });

// Pasa a mayúsculas los códigos mientras se escriben
['numero_vuelo', 'origen', 'destino', 'f-origen', 'f-destino'].forEach((id) => {
  $(id).addEventListener('input', (e) => (e.target.value = e.target.value.toUpperCase()));
});

// ---------- Inicio ----------
cargarVuelos();