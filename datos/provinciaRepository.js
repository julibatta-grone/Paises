const pool = require('../config/database');

async function listarPorPais(paisId) {
  const [rows] = await pool.execute(
    'SELECT pro_id, pais_id, pro_descripcion FROM provincias WHERE pais_id = ? ORDER BY pro_descripcion',
    [paisId]
  );
  return rows;
}

async function obtenerPorId(proId) {
  const [rows] = await pool.execute(
    'SELECT pro_id, pais_id, pro_descripcion FROM provincias WHERE pro_id = ?',
    [proId]
  );
  return rows[0] || null;
}

async function crear(paisId, descripcion) {
  const [result] = await pool.execute(
    'INSERT INTO provincias (pais_id, pro_descripcion) VALUES (?, ?)',
    [paisId, descripcion]
  );
  return obtenerPorId(result.insertId);
}

async function actualizar(proId, paisId, descripcion) {
  const [result] = await pool.execute(
    'UPDATE provincias SET pais_id = ?, pro_descripcion = ? WHERE pro_id = ?',
    [paisId, descripcion, proId]
  );
  return result.affectedRows > 0 ? obtenerPorId(proId) : null;
}

async function eliminar(proId) {
  const [result] = await pool.execute(
    'DELETE FROM provincias WHERE pro_id = ?',
    [proId]
  );
  return result.affectedRows > 0;
}

async function eliminarPorPais(paisId, connection) {
  await connection.execute('DELETE FROM provincias WHERE pais_id = ?', [paisId]);
}

module.exports = { listarPorPais, obtenerPorId, crear, actualizar, eliminar, eliminarPorPais };
