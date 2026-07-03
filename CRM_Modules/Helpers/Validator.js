/**
 * CRM_Modules/Helpers — Utilidades reutilizables sin lógica de negocio.
 */
class Validator {
    static isEmail(value) {
        return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }

    static isNonEmptyString(value) {
        return typeof value === 'string' && value.trim().length > 0;
    }

    /** Lanza un error HTTP con status, para que lo capture el Interceptor */
    static throwHttp(status, message) {
        const err = new Error(message);
        err.status = status;
        throw err;
    }
}

module.exports = Validator;
