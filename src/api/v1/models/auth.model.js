const bcrypt = require('bcryptjs');

module.exports = (sequelize, DataTypes) => {
    const Auth = sequelize.define('Auth', {
        auth_id: {
            type: DataTypes.UUID,
            primaryKey: true,
            defaultValue: DataTypes.UUIDV4,
            allowNull: false,
        },
        type: {
            type: DataTypes.ENUM('email', 'phone'),
            allowNull: true,
            validate: {
                isIn: [['email', 'phone']],
            },
        },
        identifier: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                isEmail: {
                    args: true,
                    msg: 'Identifier must be a valid email if type is email',
                },
                isMobilePhone: {
                    args: true,
                    msg: 'Identifier must be a valid phone number if type is phone',
                    options: { locale: 'en-US' },
                },
            },
        },
        password_hash: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        is_auth_type_verified: {
            type: DataTypes.TINYINT,
            defaultValue: 0,
            allowNull: true,
        },
        verification_token: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        reset_token: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        reset_token_expiry: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        last_login: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        user_id: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: 'Users',
                key: 'id',
            },
        },
    }, {
        timestamps: true,
        paranoid: true,
    });

    // Hash verification token if provided
    Auth.beforeCreate(async (auth) => {
        if (auth.verification_token) {
            auth.verification_token = await bcrypt.hash(auth.verification_token, 10);
        }
    });

    // Compare token for verification
    Auth.prototype.compareVerificationToken = async function (token) {
        return await bcrypt.compare(token, this.verification_token);
    };

    // For password resets
    Auth.prototype.compareResetToken = async function (token) {
        return await bcrypt.compare(token, this.reset_token);
    };

    return Auth;
};
