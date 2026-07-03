const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Environment = require('../../CRM_Configuration/Environment');

/**
 * CRM_Middleware/Security/Encription — Lado "cifrado" de la seguridad:
 * firma de tokens JWT y hash de passwords.
 */
class Encription {
    /** Genera un token JWT firmado con el payload del usuario */
    static generateToken(payload) {
        return jwt.sign(payload, Environment.jwt.secret, {
            expiresIn: Environment.jwt.expiresIn
        });
    }

    /** Hash unidireccional del password (bcrypt) */
    static hashPassword(plainText) {
        return bcrypt.hashSync(plainText, 10);
    }

    /** Compara password plano vs hash almacenado */
    static comparePassword(plainText, hash) {
        return bcrypt.compareSync(plainText, hash);
    }
}

module.exports = Encription;
