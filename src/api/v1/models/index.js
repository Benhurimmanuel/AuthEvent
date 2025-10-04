const { Sequelize, DataTypes } = require('sequelize');
const dbConfig = require('../config/db.config');

// Initialize Sequelize with MySQL settings
const sequelize = new Sequelize(
    dbConfig.database,
    dbConfig.username,
    dbConfig.password,
    {
        host: dbConfig.host,
        dialect: dbConfig.dialect,
        port: dbConfig.port,
        logging: false, // Disable SQL query logging, set to true for development
    }
);

const db = {};

// Import models (make sure they're available before associating them)
db.User = require('./user.model')(sequelize, DataTypes);
db.Auth = require('./auth.model')(sequelize, DataTypes);  // Fix model import (was user.model)
db.Session = require('./session.model')(sequelize, DataTypes);
db.Device = require('./devices.model')(sequelize, DataTypes);  // Fix model import (was devices.model)

// Define relationships (associations) after models are defined
db.User.hasOne(db.Auth, { foreignKey: 'user_id' });
db.Auth.belongsTo(db.User, { foreignKey: 'user_id' });

db.User.hasMany(db.Session, { foreignKey: 'user_id' });
db.Session.belongsTo(db.User, { foreignKey: 'user_id' });

db.User.hasMany(db.Device, { foreignKey: 'user_id' });
db.Device.belongsTo(db.User, { foreignKey: 'user_id' });

// Attach Sequelize instance and Sequelize class to db object
db.sequelize = sequelize;
db.Sequelize = Sequelize;

// Sync models with database
const syncDatabase = async () => {
    try {
        // You can choose between force and alter for syncing

        // This will recreate the tables if they don't exist (warning: will drop existing tables if used in production)
        // await sequelize.sync({ force: true }); 

        // This will try to alter the schema without dropping tables (recommended for prod)
        await sequelize.sync({ alter: true });

        console.log('✅ Database synchronized');
    } catch (error) {
        console.error('❌ Error syncing database:', error);
    }
};

// Call the sync function
syncDatabase();

module.exports = db;
