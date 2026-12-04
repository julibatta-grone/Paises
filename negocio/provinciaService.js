const paisRepository = require('../datos/paisRepository');
const repository = require('../datos/provinciaRepository');
const { textoObligatorio, idPositivo } = require('./validaciones');

async function listarPorPais(paisId) {
  return repository.listarPorPais(idPositivo(paisId, 'El país'));
}

async function validarDatos(data) {
  const paisId = idPositivo(data.pais_id, 'El país');
  const descripcion = textoObligatorio(data.pro_descripcion, 'La descripción de la provincia');
  if (!await paisRepository.obtenerPorId(paisId)) throw new Error('El país seleccionado no existe.');
  return { paisId, descripcion };
}

async function crear(data) {
  const { paisId, descripcion } = await validarDatos(data);
  return repository.crear(paisId, descripcion);
}

async function actualizar(id, data) {
  const proId = idPositivo(id, 'La provincia');
  const { paisId, descripcion } = await validarDatos(data);
  return repository.actualizar(proId, paisId, descripcion);
}

async function eliminar(id) { return repository.eliminar(idPositivo(id, 'La provincia')); }

module.exports = { listarPorPais, crear, actualizar, eliminar };
