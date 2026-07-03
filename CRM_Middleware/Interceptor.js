class Interceptor {
    // Interceptor Global de Errores
    static errorHandler(err, req, res, next) {
        console.error(`[Error Log]: ${err.message}`);
        res.status(err.status || 500).json({
            success: false,
            message: err.message || "Error interno del servidor"
        });
    }

    // Interceptor de Logs de peticiones
    static requestLogger(req, res, next) {
        console.log(`[Request]: ${req.method} ${req.url}`);
        next();
    }
}
module.exports = Interceptor;
