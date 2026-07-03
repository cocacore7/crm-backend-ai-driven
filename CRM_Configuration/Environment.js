const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

/**
 * CRM_Configuration/Environment — Única fuente de configuración.
 * Lee variables del archivo .env (raíz del proyecto) y las expone tipadas.
 * Ninguna otra capa debe leer process.env directamente.
 */
const Environment = {
    app: {
        port: Number(process.env.PORT) || 3000,
        env: process.env.NODE_ENV || 'development'
    },
    database: {
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT) || 1433,
        name: process.env.DB_NAME || 'CRM_DB',
        user: process.env.DB_USER || 'sa',
        password: process.env.DB_PASSWORD || '',
        dialect: process.env.DB_DIALECT || 'mssql'
    },
    jwt: {
        secret: process.env.JWT_SECRET || 'CAMBIAR_EN_PRODUCCION',
        expiresIn: process.env.JWT_EXPIRES_IN || '8h'
    }
};

module.exports = Environment;
