const pool = require('../config/database');

async function listar() {
  const [rows] = await pool.query(
    'SELECT pais_id, pais_descripcion FROM paises ORDER BY pais_descripcion'
  );
  return rows;
}

async function obtenerPorId(paisId) {
  const [rows] = await pool.execute(
    'SELECT pais_id, pais_descripcion FROM paises WHERE pais_id = ?',
    [paisId]
  );
  return rows[0] || null;
}

async function crear(descripcion) {
  const [result] = await pool.execute(
    'INSERT INTO paises (pais_descripcion) VALUES (?)',
    [descripcion]
  );
  return obtenerPorId(result.insertId);
}

async function actualizar(paisId, descripcion) {
  const [result] = await pool.execute(
    'UPDATE paises SET pais_descripcion = ? WHERE pais_id = ?',
    [descripcion, paisId]
  );
  return result.affectedRows > 0 ? obtenerPorId(paisId) : null;
}

async function eliminar(paisId, connection = pool) {
  const [result] = await connection.execute(
    'DELETE FROM paises WHERE pais_id = ?',
    [paisId]
  );
  return result.affectedRows > 0;
}

module.exports = { listar, obtenerPorId, crear, actualizar, eliminar };
