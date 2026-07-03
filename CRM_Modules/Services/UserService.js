const { UserDto, CreateUserDto } = require('../../CRM_Core/Dtos/UserDto');
const Validator = require('../Helpers/Validator');
const Encription = require('../../CRM_Middleware/Security/Encription');

/**
 * CRM_Modules/Services — Lógica de negocio de usuarios.
 * No conoce SQL ni Sequelize: solo habla con el contrato del repositorio.
 */
class UserService {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }

    async getProfile(id) {
        const user = await this.userRepository.getById(id);
        if (!user) Validator.throwHttp(404, `Usuario con id ${id} no encontrado`);
        return UserDto.fromEntity(user);
    }

    async getAll() {
        const users = await this.userRepository.getAll();
        return users.map(UserDto.fromEntity);
    }

    async createUser(body) {
        const dto = new CreateUserDto(body);

        if (!Validator.isNonEmptyString(dto.name)) Validator.throwHttp(400, 'El nombre es requerido');
        if (!Validator.isEmail(dto.email)) Validator.throwHttp(400, 'Email inválido');
        if (!Validator.isNonEmptyString(dto.password)) Validator.throwHttp(400, 'El password es requerido');

        const exists = await this.userRepository.getByEmail(dto.email);
        if (exists) Validator.throwHttp(409, 'El email ya está registrado');

        const created = await this.userRepository.create({
            name: dto.name,
            email: dto.email,
            password: Encription.hashPassword(dto.password)
        });
        return UserDto.fromEntity(created);
    }

    async updateUser(id, body) {
        const changes = {};
        if (body.name !== undefined) {
            if (!Validator.isNonEmptyString(body.name)) Validator.throwHttp(400, 'Nombre inválido');
            changes.name = body.name.trim();
        }
        if (body.email !== undefined) {
            if (!Validator.isEmail(body.email)) Validator.throwHttp(400, 'Email inválido');
            changes.email = body.email.trim().toLowerCase();
        }
        if (body.password !== undefined) {
            if (!Validator.isNonEmptyString(body.password)) Validator.throwHttp(400, 'Password inválido');
            changes.password = Encription.hashPassword(body.password);
        }

        const updated = await this.userRepository.update(id, changes);
        if (!updated) Validator.throwHttp(404, `Usuario con id ${id} no encontrado`);
        return UserDto.fromEntity(updated);
    }

    async deleteUser(id) {
        const deleted = await this.userRepository.delete(id);
        if (!deleted) Validator.throwHttp(404, `Usuario con id ${id} no encontrado`);
        return { deleted: true };
    }
}

module.exports = UserService;
