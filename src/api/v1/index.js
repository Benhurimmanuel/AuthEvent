const app = require('./app');
const { sequelize } = require('./models/index');
require('dotenv').config({ path: './src/api/v1/.env' }); // Point to your .env file

const PORT = process.env.PORT || 3000;

(async () => {
    try {
        await sequelize.authenticate();
        console.log('✅ DB connected');
        app.listen(PORT, () => {
            console.log(`🚀 Auth service running on port ${PORT}`);
        });
    } catch (err) {
        console.error('❌ Error starting server:', err);
        process.exit(1);
    }
})();
