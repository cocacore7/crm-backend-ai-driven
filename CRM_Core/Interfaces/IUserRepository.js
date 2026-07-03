/**
 * CRM_Core/Interfaces — Contratos de la arquitectura.
 * El dominio define QUÉ se necesita; la infraestructura define CÓMO.
 */
class IUserRepository {
    async getById(id) { throw new Error('getById() no implementado'); }
    async getByEmail(email) { throw new Error('getByEmail() no implementado'); }
    async getAll() { throw new Error('getAll() no implementado'); }
    async create(userData) { throw new Error('create() no implementado'); }
    async update(id, userData) { throw new Error('update() no implementado'); }
    async delete(id) { throw new Error('delete() no implementado'); }
}

module.exports = IUserRepository;
