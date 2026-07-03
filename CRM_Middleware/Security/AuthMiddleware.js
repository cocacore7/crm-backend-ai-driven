const Decription = require('./Decription');

/**
 * CRM_Middleware/Security/AuthMiddleware — Protege rutas.
 * Exige header "Authorization: Bearer <token>"; si es válido,
 * expone el payload en req.user.
 */
class AuthMiddleware {
    static authenticate(req, res, next) {
        try {
            const header = req.headers.authorization || '';
            const [scheme, token] = header.split(' ');

            if (scheme !== 'Bearer' || !token) {
                const err = new Error('Token no proporcionado');
                err.status = 401;
                throw err;
            }

            req.user = Decription.verifyToken(token);
            next();
        } catch (err) {
            next(err); // lo captura Interceptor.errorHandler
        }
    }
}

module.exports = AuthMiddleware;
