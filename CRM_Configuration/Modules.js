const UserModel = require('../CRM_Infraestructure/Models/UserModel');
const UserRepository = require('../CRM_Infraestructure/Repositories/UserRepository');
const UserService = require('../CRM_Modules/Services/UserService');
const AuthService = require('../CRM_Modules/Services/AuthService');
const UserController = require('../CRM_API/Controllers/UserController');
const AuthController = require('../CRM_API/Controllers/AuthController');

/**
 * CRM_Configuration/Modules — Composición e Inyección de Dependencias.
 * Modelo (ORM) -> Repositorio -> Servicios -> Controladores
 */
const userRepository = new UserRepository(UserModel);

const userService = new UserService(userRepository);
const authService = new AuthService(userRepository);

const userController = new UserController(userService);
const authController = new AuthController(authService);

module.exports = { userController, authController };
