const bcrypt = require('bcryptjs');

module.exports = (sequelize, DataTypes) => {
    const Session = sequelize.define('Session', {
        session_id: {
            type: DataTypes.UUID,
            primaryKey: true,
            defaultValue: DataTypes.UUIDV4,
            allowNull: false,
        },
        user_id: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: 'Users',
                key: 'id',
            },
        },
        refresh_token: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        user_agent: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        ip_address: {
            type: DataTypes.STRING(45),
            allowNull: true,
        },
        expires_at: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        is_revoked: {
            type: DataTypes.TINYINT,
            defaultValue: 0, // 0 = not revoked, 1 = revoked
            allowNull: true,
        },
        last_used_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
            allowNull: true,
        },
    }, {
        timestamps: true,
        paranoid: true,
    });

    // Hash the refresh_token before saving (for added security)
    Session.beforeCreate(async (session) => {
        if (session.refresh_token) {
            session.refresh_token = await bcrypt.hash(session.refresh_token, 10);
        }
    });

    // Compare refresh token
    Session.prototype.compareRefreshToken = async function (token) {
        return await bcrypt.compare(token, this.refresh_token);
    };

    return Session;
};
