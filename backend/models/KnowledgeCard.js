// models/KnowledgeCard.js - MySQL KnowledgeCard Model
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const KnowledgeCard = sequelize.define('KnowledgeCard', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    title: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    type: {
        type: DataTypes.ENUM('commit', 'slack', 'docs', 'pr', 'issue', 'discussion'),
        allowNull: false
    },
    author: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    date: {
        type: DataTypes.STRING(50),
        allowNull: false
    },
    summary: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    ai_summary: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    context: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    tags: {
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: []
    },
    source_file: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    source_url: {
        type: DataTypes.STRING(500),
        allowNull: true
    },
    source_id: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    related_files: {
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: []
    },
    importance: {
        type: DataTypes.INTEGER,
        defaultValue: 1,
        validate: {
            min: 1,
            max: 5
        }
    },
    metadata: {
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: {}
    }
}, {
    tableName: 'knowledge_cards',
    timestamps: true,
    indexes: [
        {
            fields: ['title']
        },
        {
            fields: ['type']
        },
        {
            fields: ['author']
        },
        {
            fields: ['created_at']
        }
    ]
});

export default KnowledgeCard;