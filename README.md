# CRM Backend — AI Driven

REST API para un CRM construida con **Node.js** y **Clean Architecture**, con persistencia en **SQL Server** vía **Sequelize (ORM)**, autenticación **JWT** y documentación interactiva con **Swagger UI**.

Repositorio: https://github.com/cocacore7/crm-backend-ai-driven

---

## 1. Stack tecnológico

| Tecnología | Versión | Rol |
|---|---|---|
| Node.js | ≥ 18 (usa `node --watch`) | Runtime |
| Express | ^4.19.2 | Framework HTTP |
| Sequelize | ^6.37.3 | ORM (toda la estructura de BD nace de los modelos) |
| tedious | ^18.2.0 | Driver SQL Server para Sequelize |
| jsonwebtoken | ^9.0.2 | Emisión y verificación de JWT |
| bcryptjs | ^2.4.3 | Hash unidireccional de passwords |
| swagger-ui-express | ^5.0.1 | Documentación OpenAPI 3 en `/api/docs` (dark theme) |
| dotenv | ^16.4.5 | Variables de entorno desde `.env` |

Sin framework de tests ni linter configurados por el momento.

## 2. Arquitectura

El proyecto sigue **Clean Architecture** con inyección de dependencias manual. Regla de dependencia: las capas externas dependen de las internas, nunca al revés. La capa de negocio no conoce SQL ni Sequelize: solo habla con el contrato `IUserRepository`.

```
HTTP Request
    │
    ▼
CRM_Middleware ──► Interceptor.requestLogger / AuthMiddleware (JWT)
    │
    ▼
CRM_API (Controllers) ──── traduce HTTP ⇄ servicios, sin lógica de negocio
    │
    ▼
CRM_Modules (Services) ─── lógica de negocio + validaciones (Validator)
    │            usa DTOs de CRM_Core y contratos (IUserRepository)
    ▼
CRM_Infraestructure ────── Repositories (acceso a datos) + Models (ORM)
    │
    ▼
SQL Server (tablas creadas/sincronizadas por sequelize.sync)
```

### Responsabilidad de cada capa

| Carpeta | Capa | Responsabilidad |
|---|---|---|
| `CRM_API/Controllers` | Presentación | Traducir HTTP ⇄ servicio. Sin lógica de negocio ni acceso a datos. |
| `CRM_Modules/Services` | Negocio | Reglas de negocio, validaciones, orquestación. No conoce el ORM. |
| `CRM_Modules/Helpers` | Utilidades | `Validator`: validaciones y errores HTTP tipados. |
| `CRM_Core/Dtos` | Dominio | DTOs que desacoplan la entidad de BD de lo que entra/sale por la API. El password nunca se expone. |
| `CRM_Core/Interfaces` | Dominio | Contratos (`IUserRepository`): el dominio define *qué*, la infraestructura define *cómo*. |
| `CRM_Infraestructure/Models` | Infraestructura | Modelos Sequelize. La estructura de BD nace aquí. |
| `CRM_Infraestructure/Repositories` | Infraestructura | Único punto de acceso a datos; todo CRUD pasa por el ORM. |
| `CRM_Middleware` | Transversal | `Interceptor` (logs y errores globales), `Security` (JWT + bcrypt). |
| `CRM_Configuration` | Composición | `Environment` (config), `Database` (conexión ORM), `Modules` (inyección de dependencias), `Swagger` (spec OpenAPI + UI). |

### Inyección de dependencias

`CRM_Configuration/Modules.js` compone el grafo completo:

```
UserModel (ORM) → UserRepository → UserService / AuthService → UserController / AuthController
```

`app.js` solo consume los controladores ya armados. Ninguna clase instancia sus propias dependencias.

## 3. Estructura del proyecto

```
Proyecto1/
├── app.js                          # Entry point: middlewares, rutas, bootstrap (BD → HTTP)
├── package.json
├── .env.example                    # Plantilla de configuración (copiar a .env)
├── CRM_API/
│   └── Controllers/
│       ├── AuthController.js       # POST /api/auth/login
│       └── UserController.js       # CRUD /api/users
├── CRM_Configuration/
│   ├── Database.js                 # Instancia única de Sequelize + initDatabase()
│   ├── Environment.js              # Única fuente de config (lee .env)
│   ├── Modules.js                  # Composición / inyección de dependencias
│   └── Swagger.js                  # Spec OpenAPI 3 + dark theme de Swagger UI
├── CRM_Core/
│   ├── Dtos/UserDto.js             # UserDto, CreateUserDto, LoginDto
│   └── Interfaces/IUserRepository.js
├── CRM_Infraestructure/
│   ├── Models/UserModel.js         # Tabla Users (Sequelize)
│   └── Repositories/UserRepository.js
├── CRM_Middleware/
│   ├── Interceptor.js              # requestLogger + errorHandler globales
│   └── Security/
│       ├── AuthMiddleware.js       # Exige Bearer token en rutas protegidas
│       ├── Encription.js           # Firma JWT + hash bcrypt
│       └── Decription.js           # Verificación/decodificación JWT
└── CRM_Modules/
    ├── Helpers/Validator.js
    └── Services/
        ├── AuthService.js          # Login: valida credenciales y emite JWT
        └── UserService.js          # Lógica de negocio del CRUD de usuarios
```

## 4. API — Endpoints

Base URL local: `http://localhost:3000`

| Método | Ruta | Auth | Descripción | Respuestas |
|---|---|---|---|---|
| POST | `/api/auth/login` | Pública | Login, devuelve JWT + datos del usuario | 200, 400, 401 |
| POST | `/api/users` | Pública | Registro de usuario | 201, 400, 409 |
| GET | `/api/users` | Bearer JWT | Listar usuarios | 200, 401 |
| GET | `/api/users/:id` | Bearer JWT | Obtener usuario por id | 200, 401, 404 |
| PUT | `/api/users/:id` | Bearer JWT | Actualizar usuario (parcial: name/email/password) | 200, 400, 401, 404 |
| DELETE | `/api/users/:id` | Bearer JWT | Eliminar usuario | 200, 401, 404 |

Formato de respuesta uniforme:

```json
// Éxito
{ "success": true, "data": { ... } }

// Error (generado por Interceptor.errorHandler)
{ "success": false, "message": "Descripción del error" }
```

Documentación interactiva: **`GET /api/docs`** (Swagger UI, dark theme, con botón *Authorize* para el token).

### Flujo de autenticación

1. `POST /api/users` — registro; el password se guarda hasheado con bcrypt (salt 10).
2. `POST /api/auth/login` — si las credenciales son válidas, se firma un JWT con payload `{ id, email }` y expiración configurable (default 8h).
3. Rutas protegidas exigen header `Authorization: Bearer <token>`; `AuthMiddleware` verifica firma y expiración y expone el payload en `req.user`.

## 5. Modelo de datos

Tabla **Users** (creada/sincronizada automáticamente por `sequelize.sync({ alter: true })` al arrancar):

| Columna | Tipo | Restricciones |
|---|---|---|
| id | INTEGER | PK, autoincrement |
| name | STRING(100) | NOT NULL |
| email | STRING(150) | NOT NULL, UNIQUE, formato email |
| password | STRING(255) | NOT NULL (hash bcrypt, nunca se expone en la API) |
| createdAt / updatedAt | DATETIME | Automáticos (timestamps de Sequelize) |

## 6. Configuración

Todas las variables se leen únicamente en `CRM_Configuration/Environment.js` (ninguna otra capa toca `process.env`). Copiar `.env.example` a `.env`:

| Variable | Default | Descripción |
|---|---|---|
| `NODE_ENV` | development | En development se loguean las queries SQL |
| `PORT` | 3000 | Puerto HTTP |
| `DB_HOST` | localhost | Host de SQL Server |
| `DB_PORT` | 1433 | Puerto de SQL Server |
| `DB_NAME` | CRM_DB | Base de datos (debe existir) |
| `DB_USER` | sa | Usuario |
| `DB_PASSWORD` | — | Password |
| `DB_DIALECT` | mssql | Dialecto Sequelize |
| `JWT_SECRET` | — | Clave de firma JWT (obligatoria en producción) |
| `JWT_EXPIRES_IN` | 8h | Expiración del token |

Conexión a BD: `encrypt: true` (compatible Azure SQL) + `trustServerCertificate: true` (SQL Server local). Pool: max 10 conexiones.

## 7. Instalación y ejecución

```bash
# 1. Clonar e instalar dependencias
git clone https://github.com/cocacore7/crm-backend-ai-driven.git
cd crm-backend-ai-driven
npm install

# 2. Configurar entorno
cp .env.example .env   # ajustar credenciales de SQL Server y JWT_SECRET

# 3. Crear la base de datos vacía en SQL Server (solo la BD; las tablas las crea el ORM)
#    CREATE DATABASE CRM_DB;

# 4. Arrancar
npm start        # producción
npm run dev      # desarrollo (recarga con node --watch)
```

Al arrancar: primero se conecta y sincroniza la BD, luego levanta el servidor HTTP. Consola esperada:

```
[DB] Conexión a SQL Server establecida
[DB] Tablas sincronizadas por el ORM
Servidor HTTP corriendo en http://localhost:3000
Documentación: http://localhost:3000/api/docs
```

### Prueba rápida (curl)

```bash
# Registro
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Oscar","email":"oscar@crm.com","password":"Secreta1!"}'

# Login → copiar data.token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"oscar@crm.com","password":"Secreta1!"}'

# Ruta protegida
curl http://localhost:3000/api/users -H "Authorization: Bearer <TOKEN>"
```

## 8. Manejo de errores y logging

- `Interceptor.requestLogger`: loguea `[Request]: MÉTODO /url` de cada petición.
- `Interceptor.errorHandler` (último middleware): captura cualquier error, loguea `[Error Log]` y responde `{ success: false, message }` con el status del error (500 por defecto).
- `Validator.throwHttp(status, message)`: patrón para lanzar errores HTTP tipados desde servicios (400 validación, 401 credenciales/token, 404 no encontrado, 409 email duplicado).
- Errores de JWT diferenciados: token faltante, inválido o expirado → 401.

## 9. Convenciones del proyecto

- Clases con inyección por constructor; sin `new` fuera de `Modules.js`.
- Los controladores nunca acceden a datos; los servicios nunca conocen HTTP ni el ORM.
- Todo acceso a BD pasa por repositorios que implementan interfaces de `CRM_Core`.
- Los DTOs normalizan entrada (`trim`, email en minúsculas) y filtran salida (sin password).
- `.env` fuera de control de versiones; `.env.example` como plantilla.

## 10. Estado actual y pendientes

Implementado: módulo de usuarios completo (CRUD), autenticación JWT, documentación Swagger, capa de seguridad (bcrypt + JWT), manejo global de errores y logs.

Posibles siguientes pasos: entidades propias del CRM (clientes, contactos, oportunidades), roles/permisos, tests automatizados (Jest + Supertest), paginación en listados, rate limiting y CORS, CI/CD.
