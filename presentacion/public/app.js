const $ = (selector) => document.querySelector(selector);
let paises = [];
let paisActivo = null;

async function api(url, options = {}) {
  const response = await fetch(`/api${url}`, { headers: { 'Content-Type': 'application/json' }, ...options });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'No se pudo completar la operación.');
  return data;
}

function alerta(mensaje, tipo = 'success') {
  $('#alertas').innerHTML = `<div class="alert alert-${tipo} alert-dismissible fade show" role="alert">${mensaje}<button type="button" class="btn-close" data-bs-dismiss="alert"></button></div>`;
}

function renderPaises() {
  $('#tablaPaises').innerHTML = paises.map(pais => `<tr class="${pais.pais_id === paisActivo ? 'table-primary' : ''}"><td>${pais.pais_id}</td><td><button class="btn btn-link p-0 text-decoration-none" data-seleccionar="${pais.pais_id}">${pais.pais_descripcion}</button></td><td><button class="btn btn-sm btn-outline-primary me-1" data-editar-pais="${pais.pais_id}">Editar</button><button class="btn btn-sm btn-outline-danger" data-eliminar-pais="${pais.pais_id}">Eliminar</button></td></tr>`).join('') || '<tr><td colspan="3" class="text-muted">No hay países cargados.</td></tr>';
  $('#provinciaPais').innerHTML = '<option value="">Seleccione...</option>' + paises.map(p => `<option value="${p.pais_id}">${p.pais_descripcion}</option>`).join('');
  if (paisActivo) $('#provinciaPais').value = paisActivo;
}

async function cargarProvincias() {
  if (!paisActivo) return;
  const pais = paises.find(p => p.pais_id === paisActivo);
  $('#paisSeleccionado').textContent = pais ? `— ${pais.pais_descripcion}` : '';
  $('#sinSeleccion').classList.add('d-none');
  const provincias = await api(`/paises/${paisActivo}/provincias`);
  $('#tablaProvincias').innerHTML = provincias.map(p => `<tr><td>${p.pro_id}</td><td>${p.pro_descripcion}</td><td><button class="btn btn-sm btn-outline-primary me-1" data-editar-provincia='${JSON.stringify(p)}'>Editar</button><button class="btn btn-sm btn-outline-danger" data-eliminar-provincia="${p.pro_id}">Eliminar</button></td></tr>`).join('') || '<tr><td colspan="3" class="text-muted">No hay provincias para este país.</td></tr>';
}

async function cargarPaises() { paises = await api('/paises'); renderPaises(); if (paisActivo && paises.some(p => p.pais_id === paisActivo)) await cargarProvincias(); }

$('#nuevoPais').onclick = () => { $('#formPais').classList.remove('d-none'); $('#paisId').value = ''; $('#paisDescripcion').value = ''; $('#paisDescripcion').focus(); };
$('#cancelarPais').onclick = () => $('#formPais').classList.add('d-none');
$('#formPais').onsubmit = async (event) => { event.preventDefault(); try { const id = $('#paisId').value; const body = JSON.stringify({ pais_descripcion: $('#paisDescripcion').value }); await api(id ? `/paises/${id}` : '/paises', { method: id ? 'PUT' : 'POST', body }); alerta(id ? 'País actualizado.' : 'País creado.'); $('#formPais').classList.add('d-none'); await cargarPaises(); } catch (e) { alerta(e.message, 'danger'); } };
$('#formProvincia').onsubmit = async (event) => { event.preventDefault(); try { const id = $('#provinciaId').value; await api(id ? `/provincias/${id}` : '/provincias', { method: id ? 'PUT' : 'POST', body: JSON.stringify({ pais_id: $('#provinciaPais').value, pro_descripcion: $('#provinciaDescripcion').value }) }); alerta(id ? 'Provincia actualizada.' : 'Provincia creada.'); limpiarProvincia(); await cargarProvincias(); } catch (e) { alerta(e.message, 'danger'); } };
$('#cancelarProvincia').onclick = limpiarProvincia;

document.addEventListener('click', async (event) => {
  const button = event.target.closest('button'); if (!button) return;
  try {
    if (button.dataset.seleccionar) { paisActivo = Number(button.dataset.seleccionar); renderPaises(); await cargarProvincias(); }
    if (button.dataset.editarPais) { const p = paises.find(item => item.pais_id === Number(button.dataset.editarPais)); $('#paisId').value = p.pais_id; $('#paisDescripcion').value = p.pais_descripcion; $('#formPais').classList.remove('d-none'); $('#paisDescripcion').focus(); }
    if (button.dataset.eliminarPais && confirm('¿Eliminar el país y todas sus provincias?')) { await api(`/paises/${button.dataset.eliminarPais}`, { method: 'DELETE' }); alerta('País y provincias eliminados.'); if (paisActivo === Number(button.dataset.eliminarPais)) { paisActivo = null; $('#tablaProvincias').innerHTML = ''; $('#sinSeleccion').classList.remove('d-none'); } await cargarPaises(); }
    if (button.dataset.editarProvincia) { const p = JSON.parse(button.dataset.editarProvincia); $('#provinciaId').value = p.pro_id; $('#provinciaPais').value = p.pais_id; $('#provinciaDescripcion').value = p.pro_descripcion; $('#cancelarProvincia').classList.remove('d-none'); $('#provinciaDescripcion').focus(); }
    if (button.dataset.eliminarProvincia && confirm('¿Eliminar esta provincia?')) { await api(`/provincias/${button.dataset.eliminarProvincia}`, { method: 'DELETE' }); alerta('Provincia eliminada.'); await cargarProvincias(); }
  } catch (e) { alerta(e.message, 'danger'); }
});

function limpiarProvincia() { $('#provinciaId').value = ''; $('#provinciaDescripcion').value = ''; $('#cancelarProvincia').classList.add('d-none'); if (paisActivo) $('#provinciaPais').value = paisActivo; }

cargarPaises().catch(e => alerta(`No se pudo conectar con MySQL: ${e.message}`, 'danger'));
