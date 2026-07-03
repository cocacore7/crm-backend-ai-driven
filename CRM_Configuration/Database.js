const { Sequelize } = require('sequelize');
const Environment = require('./Environment');

/**
 * CRM_Configuration/Database — Instancia única del ORM (Sequelize)
 * conectada a SQL Server mediante el driver "tedious".
 */
const sequelize = new Sequelize(
    Environment.database.name,
    Environment.database.user,
    Environment.database.password,
    {
        host: Environment.database.host,
        port: Environment.database.port,
        dialect: Environment.database.dialect, // 'mssql'
        logging: Environment.app.env === 'development' ? console.log : false,
        dialectOptions: {
            options: {
                encrypt: true,                 // requerido por Azure SQL
                trustServerCertificate: true   // para SQL Server local
            }
        },
        pool: { max: 10, min: 0, acquire: 30000, idle: 10000 }
    }
);

/**
 * Verifica conexión y crea/actualiza tablas según los modelos definidos.
 * (Toda la estructura de BD nace de los modelos del ORM)
 */
async function initDatabase() {
    await sequelize.authenticate();
    console.log('[DB] Conexión a SQL Server establecida');
    await sequelize.sync({ alter: true }); // crea tablas si no existen, ajusta cambios
    console.log('[DB] Tablas sincronizadas por el ORM');
}

module.exports = { sequelize, initDatabase };
