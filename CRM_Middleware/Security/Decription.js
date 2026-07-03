const jwt = require('jsonwebtoken');
const Environment = require('../../CRM_Configuration/Environment');

/**
 * CRM_Middleware/Security/Decription — Lado "descifrado" de la seguridad:
 * verificación y decodificación de tokens JWT.
 */
class Decription {
    /** Verifica firma y expiración; devuelve el payload o lanza 401 */
    static verifyToken(token) {
        try {
            return jwt.verify(token, Environment.jwt.secret);
        } catch (e) {
            const err = new Error(
                e.name === 'TokenExpiredError' ? 'Token expirado' : 'Token inválido'
            );
            err.status = 401;
            throw err;
        }
    }

    /** Decodifica sin validar firma (solo para debug/logs) */
    static decodeToken(token) {
        return jwt.decode(token);
    }
}

module.exports = Decription;
