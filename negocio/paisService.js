const pool = require('../config/database');
const repository = require('../datos/paisRepository');
const provinciaRepository = require('../datos/provinciaRepository');
const { textoObligatorio, idPositivo } = require('./validaciones');

async function listar() { return repository.listar(); }

async function crear(data) {
  return repository.crear(textoObligatorio(data.pais_descripcion, 'La descripción del país'));
}

async function actualizar(id, data) {
  return repository.actualizar(idPositivo(id, 'El país'), textoObligatorio(data.pais_descripcion, 'La descripción del país'));
}

async function eliminar(id) {
  const paisId = idPositivo(id, 'El país');
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const existe = await repository.obtenerPorId(paisId);
    if (!existe) return null;
    await provinciaRepository.eliminarPorPais(paisId, connection);
    await repository.eliminar(paisId, connection);
    await connection.commit();
    return existe;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = { listar, crear, actualizar, eliminar };
