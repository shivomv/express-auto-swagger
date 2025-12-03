/**
 * User Model Schema
 * This schema will be automatically used for User-related endpoints
 */

module.exports = {
    schema: {
        type: 'object',
        required: ['name', 'email'],
        properties: {
            id: {
                type: 'integer',
                description: 'User ID',
                example: 1
            },
            name: {
                type: 'string',
                description: 'User full name',
                minLength: 2,
                maxLength: 100,
                example: 'John Doe'
            },
            email: {
                type: 'string',
                format: 'email',
                description: 'User email address',
                example: 'john.doe@example.com'
            },
            age: {
                type: 'integer',
                minimum: 0,
                maximum: 150,
                description: 'User age',
                example: 30
            },
            role: {
                type: 'string',
                enum: ['admin', 'user', 'guest'],
                description: 'User role',
                example: 'user'
            },
            createdAt: {
                type: 'string',
                format: 'date-time',
                description: 'Account creation timestamp',
                example: '2024-01-01T00:00:00Z'
            }
        }
    }
};
