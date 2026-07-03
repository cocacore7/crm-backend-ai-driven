const Environment = require('./Environment');

/**
 * CRM_Configuration/Swagger — Spec OpenAPI 3 + opciones de UI (dark theme).
 * La UI se monta en /api/docs (ver app.js).
 */
const spec = {
    openapi: '3.0.3',
    info: {
        title: 'CRM API',
        version: '1.0.0',
        description: 'REST API con Clean Architecture — Node.js, Sequelize (SQL Server) y JWT.\n\nPara rutas protegidas: haz login, copia el token y úsalo en el botón **Authorize**.'
    },
    servers: [{ url: `http://localhost:${Environment.app.port}`, description: 'Local' }],
    tags: [
        { name: 'Auth', description: 'Autenticación y emisión de JWT' },
        { name: 'Users', description: 'CRUD de usuarios' }
    ],
    components: {
        securitySchemes: {
            bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
        },
        schemas: {
            User: {
                type: 'object',
                properties: {
                    id: { type: 'integer', example: 1 },
                    name: { type: 'string', example: 'Oscar Rodriguez' },
                    email: { type: 'string', example: 'oscar@crm.com' },
                    createdAt: { type: 'string', format: 'date-time' }
                }
            },
            CreateUser: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                    name: { type: 'string', example: 'Oscar Rodriguez' },
                    email: { type: 'string', example: 'oscar@crm.com' },
                    password: { type: 'string', example: 'Secreta1!' }
                }
            },
            UpdateUser: {
                type: 'object',
                properties: {
                    name: { type: 'string' },
                    email: { type: 'string' },
                    password: { type: 'string' }
                }
            },
            Login: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                    email: { type: 'string', example: 'oscar@crm.com' },
                    password: { type: 'string', example: 'Secreta1!' }
                }
            },
            Error: {
                type: 'object',
                properties: {
                    success: { type: 'boolean', example: false },
                    message: { type: 'string' }
                }
            }
        }
    },
    paths: {
        '/api/auth/login': {
            post: {
                tags: ['Auth'],
                summary: 'Login — devuelve token JWT',
                requestBody: {
                    required: true,
                    content: { 'application/json': { schema: { $ref: '#/components/schemas/Login' } } }
                },
                responses: {
                    200: { description: 'Token y datos del usuario' },
                    401: { description: 'Credenciales inválidas', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } }
                }
            }
        },
        '/api/users': {
            post: {
                tags: ['Users'],
                summary: 'Registrar usuario (público)',
                requestBody: {
                    required: true,
                    content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateUser' } } }
                },
                responses: {
                    201: { description: 'Usuario creado', content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } } },
                    400: { description: 'Validación fallida' },
                    409: { description: 'Email ya registrado' }
                }
            },
            get: {
                tags: ['Users'],
                summary: 'Listar usuarios',
                security: [{ bearerAuth: [] }],
                responses: {
                    200: { description: 'Lista de usuarios', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/User' } } } } },
                    401: { description: 'Token faltante o inválido' }
                }
            }
        },
        '/api/users/{id}': {
            parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
            get: {
                tags: ['Users'],
                summary: 'Obtener usuario por id',
                security: [{ bearerAuth: [] }],
                responses: {
                    200: { description: 'Usuario', content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } } },
                    401: { description: 'No autorizado' },
                    404: { description: 'No encontrado' }
                }
            },
            put: {
                tags: ['Users'],
                summary: 'Actualizar usuario',
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateUser' } } }
                },
                responses: {
                    200: { description: 'Usuario actualizado' },
                    401: { description: 'No autorizado' },
                    404: { description: 'No encontrado' }
                }
            },
            delete: {
                tags: ['Users'],
                summary: 'Eliminar usuario',
                security: [{ bearerAuth: [] }],
                responses: {
                    200: { description: 'Eliminado' },
                    401: { description: 'No autorizado' },
                    404: { description: 'No encontrado' }
                }
            }
        }
    }
};

/** Dark theme para Swagger UI (CSS inyectado en la página) */
const darkCss = `
body, .swagger-ui { background: #0f1419; }
.swagger-ui .topbar { background: #090c10; border-bottom: 1px solid #1f2733; }
.swagger-ui .info .title, .swagger-ui .info h1, .swagger-ui .info h2,
.swagger-ui .info p, .swagger-ui .info li, .swagger-ui .info .base-url,
.swagger-ui .scheme-container .schemes-title, .swagger-ui label,
.swagger-ui .opblock-tag, .swagger-ui .opblock .opblock-summary-description,
.swagger-ui .opblock-description-wrapper p, .swagger-ui .response-col_status,
.swagger-ui .response-col_description, .swagger-ui table thead tr th,
.swagger-ui table thead tr td, .swagger-ui .parameter__name, .swagger-ui .parameter__type,
.swagger-ui .tab li, .swagger-ui .model, .swagger-ui .model-title,
.swagger-ui section.models h4, .swagger-ui .dialog-ux .modal-ux-content p,
.swagger-ui .dialog-ux .modal-ux-header h3, .swagger-ui .auth-container label,
.swagger-ui .responses-inner h4, .swagger-ui .responses-inner h5,
.swagger-ui .opblock-section-header h4, .swagger-ui .opblock-section-header label {
    color: #e6e6e6 !important;
}
.swagger-ui .info .markdown code { background: #1c2430; color: #7dd3fc; }
.swagger-ui .scheme-container { background: #131a22; box-shadow: none; }
.swagger-ui .opblock { background: #131a22; border-color: #1f2733; }
.swagger-ui .opblock .opblock-section-header { background: #1a222d; }
.swagger-ui .opblock.opblock-get { border-color: #2563eb55; }
.swagger-ui .opblock.opblock-post { border-color: #16a34a55; }
.swagger-ui .opblock.opblock-put { border-color: #d9770655; }
.swagger-ui .opblock.opblock-delete { border-color: #dc262655; }
.swagger-ui input[type=text], .swagger-ui input[type=password],
.swagger-ui input[type=email], .swagger-ui textarea, .swagger-ui select {
    background: #1c2430; color: #e6e6e6; border: 1px solid #2b3546;
}
.swagger-ui .body-param__example, .swagger-ui .highlight-code,
.swagger-ui .microlight { background: #0b0f14 !important; }
.swagger-ui section.models, .swagger-ui section.models .model-container {
    background: #131a22; border-color: #1f2733;
}
.swagger-ui .dialog-ux .modal-ux { background: #131a22; border-color: #1f2733; }
.swagger-ui .dialog-ux .modal-ux-header { border-color: #1f2733; }
.swagger-ui .btn { color: #e6e6e6; border-color: #2b3546; }
.swagger-ui .btn.authorize { border-color: #16a34a; color: #4ade80; }
.swagger-ui .btn.authorize svg { fill: #4ade80; }
.swagger-ui .prop-type { color: #7dd3fc; }
.swagger-ui .parameter__name.required::after { color: #f87171; }
.swagger-ui svg.arrow, .swagger-ui .expand-operation svg, .swagger-ui .model-toggle::after { filter: invert(0.85); }
.swagger-ui .copy-to-clipboard { background: #2b3546; }
`;

const uiOptions = {
    customCss: darkCss,
    customSiteTitle: 'CRM API — Docs',
    swaggerOptions: { persistAuthorization: true }
};

module.exports = { spec, uiOptions };
