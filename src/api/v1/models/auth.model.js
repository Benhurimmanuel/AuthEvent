const bcrypt = require('bcryptjs');
const { isEmail, isMobilePhone } = require('validator'); // `validator` library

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
                isIn: [['email', 'phone']],  // Only allow 'email' or 'phone'
            },
        },
        identifier: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                // Custom validation for 'identifier' based on 'type'
                validateIdentifier(value) {
                    if (this.type === 'email') {
                        if (!isEmail(value)) {
                            throw new Error('Identifier must be a valid email if type is email');
                        }
                    } else if (this.type === 'phone') {
                        if (!isMobilePhone(value, 'en-US')) { // Use 'en-US' or other locales if needed
                            throw new Error('Identifier must be a valid phone number if type is phone');
                        }
                    } else {
                        throw new Error('Type must be either email or phone');
                    }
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

    // Hook to hash the reset token before saving it to the database
    Auth.beforeCreate(async (auth) => {
        if (auth.reset_token) {
            // Hash the reset token before saving it to the database
            auth.reset_token = await bcrypt.hash(auth.reset_token, 10);
        }
        if (auth.verification_token) {
            // Hash the verification token before saving it to the database
            auth.verification_token = await bcrypt.hash(auth.verification_token, 10);
        }

        // Ensure reset_token_expiry is set (e.g., 1 hour from now)
        if (!auth.reset_token_expiry) {
            auth.reset_token_expiry = new Date(Date.now() + 3600 * 1000); // Default expiry: 1 hour
        }
    });

    // Compare reset token during reset
    Auth.prototype.compareResetToken = async function (token) {
        return await bcrypt.compare(token, this.reset_token);
    };

    // Compare verification token during email/phone verification
    Auth.prototype.compareVerificationToken = async function (token) {
        return await bcrypt.compare(token, this.verification_token);
    };

    return Auth;
};
