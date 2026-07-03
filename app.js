const express = require('express');
const swaggerUi = require('swagger-ui-express');
const Environment = require('./CRM_Configuration/Environment');
const { initDatabase } = require('./CRM_Configuration/Database');
const SwaggerConfig = require('./CRM_Configuration/Swagger');
const Interceptor = require('./CRM_Middleware/Interceptor');
const AuthMiddleware = require('./CRM_Middleware/Security/AuthMiddleware');
const { userController, authController } = require('./CRM_Configuration/Modules');

const app = express();
app.use(express.json());

// Interceptor de logs global
app.use(Interceptor.requestLogger);

// --- Documentación Swagger (dark theme) ---
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(SwaggerConfig.spec, SwaggerConfig.uiOptions));

// --- Rutas públicas ---
app.post('/api/auth/login', (req, res, next) => authController.login(req, res, next));
app.post('/api/users', (req, res, next) => userController.createUser(req, res, next)); // registro

// --- Rutas protegidas (requieren JWT: Authorization: Bearer <token>) ---
app.get('/api/users', AuthMiddleware.authenticate, (req, res, next) => userController.getAll(req, res, next));
app.get('/api/users/:id', AuthMiddleware.authenticate, (req, res, next) => userController.getProfile(req, res, next));
app.put('/api/users/:id', AuthMiddleware.authenticate, (req, res, next) => userController.updateUser(req, res, next));
app.delete('/api/users/:id', AuthMiddleware.authenticate, (req, res, next) => userController.deleteUser(req, res, next));

// Interceptor de errores (siempre al final)
app.use(Interceptor.errorHandler);

// Arranque: primero BD (el ORM crea/sincroniza tablas), luego HTTP
async function bootstrap() {
    await initDatabase();
    app.listen(Environment.app.port, () => {
        console.log(`Servidor HTTP corriendo en http://localhost:${Environment.app.port}`);
        console.log(`Documentación: http://localhost:${Environment.app.port}/api/docs`);
    });
}

bootstrap().catch(err => {
    console.error(`[Fatal] No se pudo iniciar la aplicación: ${err.message}`);
    process.exit(1);
});
