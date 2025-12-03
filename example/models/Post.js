/**
 * Post Model Schema
 * This schema will be automatically used for Post-related endpoints
 */

module.exports = {
    schema: {
        type: 'object',
        required: ['title', 'content', 'userId'],
        properties: {
            id: {
                type: 'integer',
                description: 'Post ID',
                example: 1
            },
            title: {
                type: 'string',
                description: 'Post title',
                minLength: 5,
                maxLength: 200,
                example: 'My First Blog Post'
            },
            content: {
                type: 'string',
                description: 'Post content',
                minLength: 10,
                example: 'This is the content of my first blog post. It contains interesting information.'
            },
            userId: {
                type: 'integer',
                description: 'ID of the user who created the post',
                example: 1
            },
            published: {
                type: 'boolean',
                description: 'Whether the post is published',
                example: true
            },
            tags: {
                type: 'array',
                items: {
                    type: 'string'
                },
                description: 'Post tags',
                example: ['technology', 'programming']
            },
            createdAt: {
                type: 'string',
                format: 'date-time',
                description: 'Post creation timestamp',
                example: '2024-01-01T00:00:00Z'
            },
            updatedAt: {
                type: 'string',
                format: 'date-time',
                description: 'Post last update timestamp',
                example: '2024-01-02T00:00:00Z'
            }
        }
    }
};
