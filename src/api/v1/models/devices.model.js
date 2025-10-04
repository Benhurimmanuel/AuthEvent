module.exports = (sequelize, DataTypes) => {
    const Device = sequelize.define('Device', {
        id: {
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
        device_name: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        device_type: {
            type: DataTypes.ENUM('mobile', 'desktop', 'tablet', 'laptop'),
            allowNull: false,
        },
        device_fingerprint: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        last_used: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
            allowNull: true,
        },
        is_trusted: {
            type: DataTypes.TINYINT,
            defaultValue: 0, // 0 = untrusted, 1 = trusted device
            allowNull: true,
        },
        is_active: {
            type: DataTypes.TINYINT,
            defaultValue: 0, // 0 = inactive, 1 = active device
            allowNull: true,
        },
        is_deleted: {
            type: DataTypes.TINYINT,
            defaultValue: 0, // 0 = not deleted, 1 = deleted
            allowNull: true,
        },
    }, {
        timestamps: true,
        paranoid: true, // Soft delete functionality
    });

    return Device;
};
