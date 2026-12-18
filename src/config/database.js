const { Sequelize } = require('sequelize');
require('dotenv').config();

if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required. Set it to your Neon PostgreSQL connection string.');
}

const sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    dialectOptions: {
        ssl: {
            require: true,
            rejectUnauthorized: false,
        },
        connectionTimeoutMillis: 60000,
    },
    pool: {
        max: 10,
        min: 0,
        acquire: 60000,      // Increased for better stability
        idle: 10000,
    },
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    define: {
        timestamps: true,
        underscored: true,
    },
});

module.exports = sequelize;
