# Paises

Aplicación web de ABM (CRUD) de países y provincias con relación Master-Detail. Los datos se leen y guardan exclusivamente en MySQL.

## Tecnologías

- Node.js, Express y `mysql2`.
- MySQL 8+.
- HTML, CSS, JavaScript y Bootstrap 5.
- Arquitectura de tres capas: `presentacion/`, `negocio/` y `datos/`.

## Configuración de MySQL

La base debe llamarse `Paises_7A` y contener exactamente estas tablas y columnas:

```sql
CREATE DATABASE IF NOT EXISTS Paises_7A;
USE Paises_7A;

CREATE TABLE IF NOT EXISTS paises (
  pais_id INT PRIMARY KEY AUTO_INCREMENT,
  pais_descripcion VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS provincias (
  pro_id INT PRIMARY KEY AUTO_INCREMENT,
  pais_id INT NOT NULL,
  pro_descripcion VARCHAR(50) NOT NULL,
  CONSTRAINT fk_provincias_paises FOREIGN KEY (pais_id) REFERENCES paises(pais_id)
);
```

Los países y provincias existentes no se inicializan ni se duplican al arrancar. Copiar `.env.example` como `.env` y configurar allí la contraseña de `root` (y cualquier otro valor de conexión).

## Ejecución

```bash
npm install
npm start
```

Abrir http://localhost:3000. Para desarrollo puede usarse `npm run dev`.

Para crear las tablas faltantes y cargar los 20 países latinoamericanos y las 24 jurisdicciones de Argentina sin duplicar registros:

```bash
npm run seed
```

La carga consulta cada registro existente, obtiene el `pais_id` real de Argentina y no elimina información.

## Uso

En **Países**, seleccionar **Nuevo país**, escribir una descripción y guardar. Cada fila permite editar o eliminar; eliminar un país elimina también sus provincias asociadas dentro de una transacción.

Al seleccionar el nombre de un país se carga su detalle de provincias. El formulario de provincias permite elegir el país desde un desplegable, crear, editar y eliminar registros. Las descripciones son obligatorias y están limitadas a 50 caracteres.

## API

La interfaz usa estos endpoints parametrizados:

- `GET/POST /api/paises`
- `PUT/DELETE /api/paises/:id`
- `GET /api/paises/:paisId/provincias`
- `POST /api/provincias`
- `PUT/DELETE /api/provincias/:id`
