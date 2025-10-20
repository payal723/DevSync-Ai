// config/database.js - MySQL Database Configuration
import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

// Configure database based on dialect
let sequelize;

if (process.env.DB_DIALECT === 'sqlite') {
    // SQLite configuration (no installation required)
    sequelize = new Sequelize({
        dialect: 'sqlite',
        storage: process.env.DB_STORAGE || './database.sqlite',
        logging: process.env.NODE_ENV === 'development' ? console.log : false,
        define: {
            timestamps: true,
            underscored: true,
            freezeTableName: true
        }
    });
} else {
    // MySQL configuration
    sequelize = new Sequelize(
        process.env.DB_NAME || 'devsync_ai',
        process.env.DB_USER || 'root',
        process.env.DB_PASSWORD || '',
        {
            host: process.env.DB_HOST || 'localhost',
            port: process.env.DB_PORT || 3306,
            dialect: process.env.DB_DIALECT || 'mysql',
            logging: process.env.NODE_ENV === 'development' ? console.log : false,
            pool: {
                max: 5,
                min: 0,
                acquire: 30000,
                idle: 10000
            },
            define: {
                timestamps: true,
                underscored: true,
                freezeTableName: true
            }
        }
    );
}

// Test connection
async function testConnection() {
    try {
        await sequelize.authenticate();
        console.log('✅ MySQL connection established successfully');
        return true;
    } catch (error) {
        console.error('❌ Unable to connect to MySQL:', error.message);
        return false;
    }
}

export { sequelize, testConnection };
export default sequelize;