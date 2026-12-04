require('dotenv').config();
const pool = require('../config/database');

const paises = [
  'Argentina', 'Bolivia', 'Brasil', 'Chile', 'Colombia', 'Costa Rica', 'Cuba',
  'Ecuador', 'El Salvador', 'Guatemala', 'Haití', 'Honduras', 'México',
  'Nicaragua', 'Panamá', 'Paraguay', 'Perú', 'República Dominicana', 'Uruguay',
  'Venezuela'
];

const provinciasArgentina = [
  'Buenos Aires', 'Catamarca', 'Chaco', 'Chubut', 'Córdoba', 'Corrientes',
  'Entre Ríos', 'Formosa', 'Jujuy', 'La Pampa', 'La Rioja', 'Mendoza',
  'Misiones', 'Neuquén', 'Río Negro', 'Salta', 'San Juan', 'San Luis',
  'Santa Cruz', 'Santa Fe', 'Santiago del Estero', 'Tierra del Fuego',
  'Tucumán', 'Ciudad Autónoma de Buenos Aires'
];

async function crearTablas(connection) {
  await connection.query(`CREATE TABLE IF NOT EXISTS paises (
    pais_id INT PRIMARY KEY AUTO_INCREMENT,
    pais_descripcion VARCHAR(50) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  await connection.query(`CREATE TABLE IF NOT EXISTS provincias (
    pro_id INT PRIMARY KEY AUTO_INCREMENT,
    pais_id INT NOT NULL,
    pro_descripcion VARCHAR(50) NOT NULL,
    CONSTRAINT fk_provincias_paises FOREIGN KEY (pais_id) REFERENCES paises(pais_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
}

async function insertarSiNoExiste(connection, tabla, columna, descripcion, extra = []) {
  const [rows] = await connection.execute(
    `SELECT ${tabla === 'paises' ? 'pais_id' : 'pro_id'} AS id FROM ${tabla} WHERE ${columna} = ? LIMIT 1`,
    [descripcion]
  );
  if (rows.length > 0) return { id: rows[0].id, insertado: false };
  const values = [descripcion, ...extra];
  const columns = tabla === 'paises' ? '(pais_descripcion)' : '(pro_descripcion, pais_id)';
  const [result] = await connection.execute(
    `INSERT INTO ${tabla} ${columns} VALUES (${values.map(() => '?').join(', ')})`,
    values
  );
  return { id: result.insertId, insertado: true };
}

async function seed() {
  const connection = await pool.getConnection();
  let paisesInsertados = 0;
  let provinciasInsertadas = 0;
  try {
    await connection.beginTransaction();
    await crearTablas(connection);
    for (const descripcion of paises) {
      const resultado = await insertarSiNoExiste(connection, 'paises', 'pais_descripcion', descripcion);
      if (resultado.insertado) paisesInsertados += 1;
    }
    const [argentinaRows] = await connection.execute(
      'SELECT pais_id FROM paises WHERE pais_descripcion = ? LIMIT 1',
      ['Argentina']
    );
    if (argentinaRows.length === 0) throw new Error('No se pudo obtener el pais_id de Argentina.');
    const argentinaId = argentinaRows[0].pais_id;
    for (const descripcion of provinciasArgentina) {
      const resultado = await insertarSiNoExiste(connection, 'provincias', 'pro_descripcion', descripcion, [argentinaId]);
      if (resultado.insertado) provinciasInsertadas += 1;
    }
    await connection.commit();
    console.log(`Carga finalizada: ${paisesInsertados} países y ${provinciasInsertadas} provincias nuevas.`);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
    await pool.end();
  }
}

seed().catch(error => {
  console.error('No se pudo completar la carga inicial:', error.message);
  process.exitCode = 1;
});
