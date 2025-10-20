// models/Activity.js - MySQL Activity Model
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Activity = sequelize.define('Activity', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    type: {
        type: DataTypes.ENUM('query', 'upload', 'generated'),
        allowNull: false
    },
    action: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    detail: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    user: {
        type: DataTypes.STRING(100),
        defaultValue: 'User'
    }
}, {
    tableName: 'activities',
    timestamps: true,
    indexes: [
        {
            fields: ['type']
        },
        {
            fields: ['created_at']
        }
    ]
});

export default Activity;