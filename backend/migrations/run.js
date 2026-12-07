const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const run = async () => {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      multipleStatements: true
    });

    console.log('Creando base de datos y tablas...');
    const schema = fs.readFileSync(path.join(__dirname, '../../database/schema.sql'), 'utf8');
    await connection.query(schema);

    console.log('Migración completada exitosamente.');
    console.log('Base de datos: ' + (process.env.DB_NAME || 'calzados_db'));
  } catch (error) {
    console.error('Error en la migración:', error.message);
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
};

run();