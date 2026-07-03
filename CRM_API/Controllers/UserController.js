/**
 * CRM_API/Controllers — Capa de presentación (REST).
 * Solo traduce HTTP <-> servicio, sin lógica de negocio ni acceso a datos.
 */
class UserController {
    constructor(userService) {
        this.userService = userService;
    }

    // GET /api/users/:id (protegido)
    async getProfile(req, res, next) {
        try {
            const user = await this.userService.getProfile(req.params.id);
            res.status(200).json({ success: true, data: user });
        } catch (err) {
            next(err);
        }
    }

    // GET /api/users (protegido)
    async getAll(req, res, next) {
        try {
            const users = await this.userService.getAll();
            res.status(200).json({ success: true, data: users });
        } catch (err) {
            next(err);
        }
    }

    // POST /api/users (público — registro)
    async createUser(req, res, next) {
        try {
            const user = await this.userService.createUser(req.body);
            res.status(201).json({ success: true, data: user });
        } catch (err) {
            next(err);
        }
    }

    // PUT /api/users/:id (protegido)
    async updateUser(req, res, next) {
        try {
            const user = await this.userService.updateUser(req.params.id, req.body);
            res.status(200).json({ success: true, data: user });
        } catch (err) {
            next(err);
        }
    }

    // DELETE /api/users/:id (protegido)
    async deleteUser(req, res, next) {
        try {
            const result = await this.userService.deleteUser(req.params.id);
            res.status(200).json({ success: true, data: result });
        } catch (err) {
            next(err);
        }
    }
}

module.exports = UserController;
