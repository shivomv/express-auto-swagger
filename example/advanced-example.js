const express = require('express');
const autoSwagger = require('express-auto-swagger');

// Create Express application
const app = express();

// Add middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize express-auto-swagger with custom configuration
const swaggerResult = autoSwagger(app, {
    title: 'Advanced API Example',
    version: '2.1.0',
    docsPath: '/api-docs',
    jsonPath: '/api/openapi.json'
});

console.log('🚀 Advanced express-auto-swagger example initialized!');
console.log(`📖 API Documentation: http://localhost:3001${swaggerResult.config.docsPath}`);
console.log(`📄 OpenAPI JSON: http://localhost:3001${swaggerResult.config.jsonPath}`);

// Demonstrate accessing the registry for advanced usage
console.log(`\n🔍 Registry info:`);
console.log(`   Initial routes: ${swaggerResult.getRoutes().length}`);

// API versioning example
const v1Router = express.Router();
const v2Router = express.Router();

// V1 API routes
v1Router.get('/users', (req, res) => {
    res.json({
        version: 'v1',
        users: [
            { id: 1, name: 'John' },
            { id: 2, name: 'Jane' }
        ]
    });
});

v1Router.get('/users/:id', (req, res) => {
    res.json({
        version: 'v1',
        user: { id: parseInt(req.params.id), name: 'User ' + req.params.id }
    });
});

// V2 API routes (enhanced)
v2Router.get('/users', (req, res) => {
    res.json({
        version: 'v2',
        users: [
            { id: 1, name: 'John Doe', email: 'john@example.com', createdAt: '2023-01-01' },
            { id: 2, name: 'Jane Smith', email: 'jane@example.com', createdAt: '2023-01-02' }
        ],
        pagination: {
            page: 1,
            limit: 10,
            total: 2
        }
    });
});

v2Router.get('/users/:id', (req, res) => {
    res.json({
        version: 'v2',
        user: { 
            id: parseInt(req.params.id), 
            name: 'User ' + req.params.id,
            email: `user${req.params.id}@example.com`,
            createdAt: '2023-01-01'
        }
    });
});

// Mount versioned routes
app.use('/api/v1', v1Router);
app.use('/api/v2', v2Router);

// Complex nested routes
app.get('/organizations/:orgId/teams/:teamId/members', (req, res) => {
    res.json({
        organizationId: req.params.orgId,
        teamId: req.params.teamId,
        members: [
            { id: 1, name: 'Alice', role: 'admin' },
            { id: 2, name: 'Bob', role: 'member' }
        ]
    });
});

app.post('/organizations/:orgId/teams/:teamId/members/:memberId/permissions', (req, res) => {
    res.json({
        organizationId: req.params.orgId,
        teamId: req.params.teamId,
        memberId: req.params.memberId,
        permissions: req.body.permissions || [],
        updated: true
    });
});

// Routes with query parameters
app.get('/search', (req, res) => {
    const { q, type, limit, offset } = req.query;
    res.json({
        query: q,
        type: type || 'all',
        limit: parseInt(limit) || 10,
        offset: parseInt(offset) || 0,
        results: []
    });
});

// File upload simulation
app.post('/upload', (req, res) => {
    res.json({
        success: true,
        message: 'File upload endpoint (simulation)',
        filename: 'example.jpg',
        size: 1024
    });
});

// Bulk operations
app.post('/users/bulk', (req, res) => {
    const { operation, userIds } = req.body;
    res.json({
        operation,
        userIds,
        processed: userIds ? userIds.length : 0,
        success: true
    });
});

// Different response formats
app.get('/data/xml', (req, res) => {
    res.set('Content-Type', 'application/xml');
    res.send(`<?xml version="1.0"?>
<data>
    <message>This endpoint returns XML</message>
    <timestamp>${new Date().toISOString()}</timestamp>
</data>`);
});

app.get('/data/csv', (req, res) => {
    res.set('Content-Type', 'text/csv');
    res.send(`id,name,email
1,John Doe,john@example.com
2,Jane Smith,jane@example.com`);
});

// Authentication simulation
app.post('/auth/login', (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({
            error: 'Username and password required'
        });
    }
    
    res.json({
        token: 'jwt-token-here',
        user: { id: 1, username },
        expiresIn: 3600
    });
});

app.post('/auth/refresh', (req, res) => {
    res.json({
        token: 'new-jwt-token-here',
        expiresIn: 3600
    });
});

// WebSocket endpoint simulation
app.get('/ws/connect', (req, res) => {
    res.json({
        message: 'WebSocket connection endpoint',
        url: 'ws://localhost:3001/ws',
        protocols: ['chat', 'notifications']
    });
});

// Health check with detailed info
app.get('/health/detailed', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        version: process.version,
        routes: swaggerResult.getRoutes().length,
        environment: process.env.NODE_ENV || 'development'
    });
});

// Demonstrate dynamic route registration (only when running as main module)
if (require.main === module) {
    setTimeout(() => {
        app.get('/dynamic/route', (req, res) => {
            res.json({
                message: 'This route was added dynamically after server startup',
                timestamp: new Date().toISOString()
            });
        });
        
        console.log(`\n🔄 Dynamic route added! Total routes: ${swaggerResult.getRoutes().length}`);
        console.log('   GET /dynamic/route - Check the documentation to see it appear!');
    }, 5000);
}

// Error handling
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        error: 'Internal server error',
        message: err.message
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Endpoint not found',
        path: req.originalUrl,
        method: req.method
    });
});

// Start server only if this file is run directly
if (require.main === module) {
    const PORT = process.env.PORT || 3001;
    app.listen(PORT, () => {
        console.log(`\n🌟 Advanced example server running on port ${PORT}`);
        console.log(`\n📚 Available endpoint categories:`);
        console.log(`   🔗 API Versioning: /api/v1/*, /api/v2/*`);
        console.log(`   🏢 Organizations: /organizations/:orgId/teams/:teamId/*`);
        console.log(`   🔍 Search: /search`);
        console.log(`   📁 Upload: /upload`);
        console.log(`   👥 Bulk ops: /users/bulk`);
        console.log(`   📄 Formats: /data/xml, /data/csv`);
        console.log(`   🔐 Auth: /auth/login, /auth/refresh`);
        console.log(`   🌐 WebSocket: /ws/connect`);
        console.log(`   ❤️  Health: /health/detailed`);
        console.log(`   ⚡ Dynamic: /dynamic/route (added after 5s)`);
        console.log(`\n🔗 Documentation:`);
        console.log(`   Swagger UI: http://localhost:${PORT}/api-docs`);
        console.log(`   OpenAPI JSON: http://localhost:${PORT}/api/openapi.json`);
        console.log(`\n💡 This example shows advanced features and custom configuration!`);
    });
}

module.exports = app;