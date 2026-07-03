const { DataTypes } = require('sequelize');
const { sequelize } = require('../../CRM_Configuration/Database');

/**
 * CRM_Infraestructure/Models — Modelos del ORM.
 * La tabla "Users" se crea/actualiza desde esta definición (sequelize.sync).
 */
const UserModel = sequelize.define('User', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    email: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true,
        validate: { isEmail: true }
    },
    password: {
        type: DataTypes.STRING(255),
        allowNull: false
    }
}, {
    tableName: 'Users',
    timestamps: true // createdAt / updatedAt automáticos
});

module.exports = UserModel;
