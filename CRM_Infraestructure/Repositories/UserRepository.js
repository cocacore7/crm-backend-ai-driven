const IUserRepository = require('../../CRM_Core/Interfaces/IUserRepository');

/**
 * CRM_Infraestructure/Repositories — Único punto de acceso a datos.
 * Todo insert/update/delete/select pasa por el ORM (Sequelize).
 * El modelo se inyecta desde CRM_Configuration/Modules.js.
 */
class UserRepository extends IUserRepository {
    constructor(userModel) {
        super();
        this.userModel = userModel;
    }

    async getById(id) {
        const user = await this.userModel.findByPk(Number(id));
        return user ? user.get({ plain: true }) : null;
    }

    async getByEmail(email) {
        const user = await this.userModel.findOne({ where: { email } });
        return user ? user.get({ plain: true }) : null;
    }

    async getAll() {
        const users = await this.userModel.findAll({ order: [['id', 'ASC']] });
        return users.map(u => u.get({ plain: true }));
    }

    async create(userData) {
        const user = await this.userModel.create(userData); // INSERT via ORM
        return user.get({ plain: true });
    }

    async update(id, userData) {
        const user = await this.userModel.findByPk(Number(id));
        if (!user) return null;
        await user.update(userData); // UPDATE via ORM
        return user.get({ plain: true });
    }

    async delete(id) {
        const deleted = await this.userModel.destroy({ where: { id: Number(id) } });
        return deleted > 0; // DELETE via ORM
    }
}

module.exports = UserRepository;
