/**
 * CRM_API/Controllers — Autenticación (REST).
 */
class AuthController {
    constructor(authService) {
        this.authService = authService;
    }

    // POST /api/auth/login
    async login(req, res, next) {
        try {
            const result = await this.authService.login(req.body);
            res.status(200).json({ success: true, data: result });
        } catch (err) {
            next(err);
        }
    }
}

module.exports = AuthController;
