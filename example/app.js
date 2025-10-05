const express = require('express');
const autoSwagger = require('../index.js');

// Create Express application
const app = express();

// Add JSON parsing middleware
app.use(express.json());

// Initialize express-auto-swagger with custom configuration
const swaggerResult = autoSwagger(app, {
    title: 'My API',
    version: '1.0.0',
    docsPath: '/docs',
    jsonPath: '/openapi.json'
});

console.log('🚀 express-auto-swagger initialized!');
console.log(`📖 API Documentation: http://localhost:3000${swaggerResult.config.docsPath}`);
console.log(`📄 OpenAPI JSON: http://localhost:3000${swaggerResult.config.jsonPath}`);

// Sample data
let users = [
    { id: 1, name: 'John Doe', email: 'john@example.com', age: 30 },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', age: 25 },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', age: 35 }
];

let posts = [
    { id: 1, title: 'First Post', content: 'This is the first post', userId: 1 },
    { id: 2, title: 'Second Post', content: 'This is the second post', userId: 2 },
    { id: 3, title: 'Third Post', content: 'This is the third post', userId: 1 }
];

// Health check endpoint
app.get('/health', (_req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// User endpoints
app.get('/users', (req, res) => {
    res.json({
        success: true,
        data: users,
        count: users.length
    });
});

app.get('/users/:id', (req, res) => {
    const userId = parseInt(req.params.id);
    const user = users.find(u => u.id === userId);

    if (!user) {
        return res.status(404).json({
            success: false,
            error: 'User not found'
        });
    }

    res.json({
        success: true,
        data: user
    });
});

app.post('/users', (req, res) => {
    const { name, email, age } = req.body;

    if (!name || !email) {
        return res.status(400).json({
            success: false,
            error: 'Name and email are required'
        });
    }

    const newUser = {
        id: Math.max(...users.map(u => u.id)) + 1,
        name,
        email,
        age: age || null
    };

    users.push(newUser);

    res.status(201).json({
        success: true,
        data: newUser
    });
});

app.put('/users/:id', (req, res) => {
    const userId = parseInt(req.params.id);
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex === -1) {
        return res.status(404).json({
            success: false,
            error: 'User not found'
        });
    }

    const { name, email, age } = req.body;

    if (name) users[userIndex].name = name;
    if (email) users[userIndex].email = email;
    if (age !== undefined) users[userIndex].age = age;

    res.json({
        success: true,
        data: users[userIndex]
    });
});

app.delete('/users/:id', (req, res) => {
    const userId = parseInt(req.params.id);
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex === -1) {
        return res.status(404).json({
            success: false,
            error: 'User not found'
        });
    }

    users.splice(userIndex, 1);

    res.status(204).send();
});

// Post endpoints
app.get('/posts', (req, res) => {
    const { userId } = req.query;
    let filteredPosts = posts;

    if (userId) {
        filteredPosts = posts.filter(p => p.userId === parseInt(userId));
    }

    res.json({
        success: true,
        data: filteredPosts,
        count: filteredPosts.length
    });
});

app.get('/posts/:id', (req, res) => {
    const postId = parseInt(req.params.id);
    const post = posts.find(p => p.id === postId);

    if (!post) {
        return res.status(404).json({
            success: false,
            error: 'Post not found'
        });
    }

    res.json({
        success: true,
        data: post
    });
});

app.post('/posts', (req, res) => {
    const { title, content, userId } = req.body;

    if (!title || !content || !userId) {
        return res.status(400).json({
            success: false,
            error: 'Title, content, and userId are required'
        });
    }

    const newPost = {
        id: Math.max(...posts.map(p => p.id)) + 1,
        title,
        content,
        userId: parseInt(userId)
    };

    posts.push(newPost);

    res.status(201).json({
        success: true,
        data: newPost
    });
});

// Nested resource endpoints
app.get('/users/:userId/posts', (req, res) => {
    const userId = parseInt(req.params.userId);
    const userPosts = posts.filter(p => p.userId === userId);

    res.json({
        success: true,
        data: userPosts,
        count: userPosts.length
    });
});

app.get('/users/:userId/posts/:postId', (req, res) => {
    const userId = parseInt(req.params.userId);
    const postId = parseInt(req.params.postId);

    const post = posts.find(p => p.id === postId && p.userId === userId);

    if (!post) {
        return res.status(404).json({
            success: false,
            error: 'Post not found for this user'
        });
    }

    res.json({
        success: true,
        data: post
    });
});

// Different HTTP methods demonstration
app.patch('/users/:id/status', (req, res) => {
    const userId = parseInt(req.params.id);
    const user = users.find(u => u.id === userId);

    if (!user) {
        return res.status(404).json({
            success: false,
            error: 'User not found'
        });
    }

    const { status } = req.body;
    user.status = status || 'active';

    res.json({
        success: true,
        data: user
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        error: 'Internal server error'
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found'
    });
});

// Start server only if this file is run directly
if (require.main === module) {
    const PORT = process.env.PORT || 3010;
    app.listen(PORT, () => {
        console.log(`\n🌟 Server running on port ${PORT}`);
        console.log(`\n📚 Available endpoints:`);
        console.log(`   GET    /health`);
        console.log(`   GET    /users`);
        console.log(`   POST   /users`);
        console.log(`   GET    /users/:id`);
        console.log(`   PUT    /users/:id`);
        console.log(`   DELETE /users/:id`);
        console.log(`   PATCH  /users/:id/status`);
        console.log(`   GET    /posts`);
        console.log(`   POST   /posts`);
        console.log(`   GET    /posts/:id`);
        console.log(`   GET    /users/:userId/posts`);
        console.log(`   GET    /users/:userId/posts/:postId`);
        console.log(`\n🔗 Documentation:`);
        console.log(`   Swagger UI: http://localhost:${PORT}/docs`);
        console.log(`   OpenAPI JSON: http://localhost:${PORT}/openapi.json`);
        console.log(`\n💡 Try making requests to see the auto-generated documentation!`);
    });
}

module.exports = app;