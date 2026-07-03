/**
 * CRM_Core/Dtos — Objetos de transferencia de datos.
 * Desacoplan la entidad de BD de lo que entra/sale por la API.
 */
class UserDto {
    constructor({ id, name, email, createdAt }) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.createdAt = createdAt;
        // Campos sensibles (password) NUNCA se exponen aquí.
    }

    static fromEntity(entity) {
        return new UserDto(entity);
    }
}

class CreateUserDto {
    constructor({ name, email, password }) {
        this.name = name?.trim();
        this.email = email?.trim().toLowerCase();
        this.password = password;
    }
}

class LoginDto {
    constructor({ email, password }) {
        this.email = email?.trim().toLowerCase();
        this.password = password;
    }
}

module.exports = { UserDto, CreateUserDto, LoginDto };
