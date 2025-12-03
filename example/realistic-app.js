/**
 * Realistic Express Application
 * 
 * This example demonstrates how a real user would structure their Express app:
 * - Separate controllers for business logic
 * - Separate route files
 * - Models directory for schemas
 * - Clean app.js with minimal setup
 */

const express = require('express');
const path = require('path');
const autoSwagger = require('../index');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize auto-swagger with models directory and JWT authentication
const swagger = autoSwagger(app, {
    title: 'My Awesome API',
    version: '1.0.0',
    docsPath: '/docs',
    jsonPath: '/openapi.json',
    modelsPath: path.join(__dirname, 'models'),
    security: {
        jwt: true  // Enable JWT Bearer token authentication
    },
    servers: [
        {
            url: 'http://localhost:3001',
            description: 'Development server'
        },
        {
            url: 'https://api.example.com',
            description: 'Production server'
        }
    ]
});

console.log('✅ Auto-Swagger initialized');
console.log('📦 Models loaded:', Object.keys(swagger.registry.models));

// Import routes
const userRoutes = require('./routes/userRoutes');
const postRoutes = require('./routes/postRoutes');
const authRoutes = require('./routes/authRoutes');

// Bind models to routers (this is the key step!)
swagger.bindModel(userRoutes, 'User');
swagger.bindModel(postRoutes, 'Post');

// Mount routes
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);
app.use('/auth', authRoutes);

// Health check endpoint (direct route)
app.get('/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to My Awesome API',
        version: '1.0.0',
        docs: '/docs',
        endpoints: {
            users: '/api/users',
            posts: '/api/posts',
            auth: '/auth'
        }
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
        error: 'Something went wrong!',
        message: err.message 
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ 
        error: 'Not Found',
        path: req.path 
    });
});

// Start server
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
    console.log('\n🚀 Server is running!');
    console.log(`📍 Server: http://localhost:${PORT}`);
    console.log(`📖 API Docs: http://localhost:${PORT}/docs`);
    console.log(`📄 OpenAPI JSON: http://localhost:${PORT}/openapi.json`);
    console.log('\n📊 Available Routes:');
    console.log('  GET    /');
    console.log('  GET    /health');
    console.log('  GET    /api/users');
    console.log('  POST   /api/users');
    console.log('  GET    /api/users/:id');
    console.log('  PUT    /api/users/:id');
    console.log('  PATCH  /api/users/:id');
    console.log('  DELETE /api/users/:id');
    console.log('  GET    /api/posts');
    console.log('  POST   /api/posts');
    console.log('  GET    /api/posts/:id');
    console.log('  PUT    /api/posts/:id');
    console.log('  DELETE /api/posts/:id');
    console.log('  POST   /auth/login');
    console.log('  POST   /auth/register');
    console.log('  POST   /auth/logout');
    console.log('\n✨ Try it out at http://localhost:' + PORT + '/docs');
});

module.exports = app;
