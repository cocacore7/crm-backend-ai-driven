const { UserDto, LoginDto } = require('../../CRM_Core/Dtos/UserDto');
const Validator = require('../Helpers/Validator');
const Encription = require('../../CRM_Middleware/Security/Encription');

/**
 * CRM_Modules/Services — Autenticación: valida credenciales y emite JWT.
 */
class AuthService {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }

    async login(body) {
        const dto = new LoginDto(body);

        if (!Validator.isEmail(dto.email)) Validator.throwHttp(400, 'Email inválido');
        if (!Validator.isNonEmptyString(dto.password)) Validator.throwHttp(400, 'El password es requerido');

        const user = await this.userRepository.getByEmail(dto.email);
        if (!user || !Encription.comparePassword(dto.password, user.password)) {
            Validator.throwHttp(401, 'Credenciales inválidas');
        }

        const token = Encription.generateToken({ id: user.id, email: user.email });
        return { token, user: UserDto.fromEntity(user) };
    }
}

module.exports = AuthService;
