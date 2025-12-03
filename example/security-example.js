/**
 * Security Configuration Example
 * 
 * This example demonstrates all available security options:
 * - JWT Bearer Token
 * - API Key
 * - Basic Authentication
 * - OAuth2
 */

const express = require('express');
const path = require('path');
const autoSwagger = require('../index');

const app = express();
app.use(express.json());

// ============================================
// EXAMPLE 1: JWT Bearer Token (Most Common)
// ============================================
const swaggerJWT = autoSwagger(app, {
    title: 'API with JWT Authentication',
    version: '1.0.0',
    docsPath: '/docs',
    modelsPath: path.join(__dirname, 'models'),
    security: {
        jwt: true  // Enable JWT Bearer authentication
    },
    servers: [
        { url: 'http://localhost:3000', description: 'Development' },
        { url: 'https://api.example.com', description: 'Production' }
    ]
});

// ============================================
// EXAMPLE 2: API Key Authentication
// ============================================
/*
const swaggerAPIKey = autoSwagger(app, {
    title: 'API with API Key',
    version: '1.0.0',
    security: {
        apiKey: {
            in: 'header',        // 'header', 'query', or 'cookie'
            name: 'X-API-Key'    // Header/query parameter name
        }
    }
});
*/

// ============================================
// EXAMPLE 3: Basic Authentication
// ============================================
/*
const swaggerBasic = autoSwagger(app, {
    title: 'API with Basic Auth',
    version: '1.0.0',
    security: {
        basic: true
    }
});
*/

// ============================================
// EXAMPLE 4: Multiple Security Schemes
// ============================================
/*
const swaggerMultiple = autoSwagger(app, {
    title: 'API with Multiple Auth Methods',
    version: '1.0.0',
    security: {
        jwt: true,
        apiKey: {
            in: 'header',
            name: 'X-API-Key'
        }
    }
});
*/

// ============================================
// EXAMPLE 5: OAuth2
// ============================================
/*
const swaggerOAuth = autoSwagger(app, {
    title: 'API with OAuth2',
    version: '1.0.0',
    security: {
        oauth2: {
            flows: {
                authorizationCode: {
                    authorizationUrl: 'https://example.com/oauth/authorize',
                    tokenUrl: 'https://example.com/oauth/token',
                    scopes: {
                        'read:users': 'Read user information',
                        'write:users': 'Modify user information',
                        'admin': 'Admin access'
                    }
                }
            }
        }
    }
});
*/

// ============================================
// JWT Authentication Middleware (Example)
// ============================================
const authenticateJWT = (req, res, next) => {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Missing or invalid authorization header' });
    }
    
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    // In real app, verify JWT token here
    // For demo, we just check if token exists
    if (!token) {
        return res.status(401).json({ error: 'Invalid token' });
    }
    
    // Mock user from token
    req.user = { id: 1, name: 'John Doe', role: 'admin' };
    next();
};

// ============================================
// Routes
// ============================================

// Import routes
const userRoutes = require('./routes/userRoutes');
const postRoutes = require('./routes/postRoutes');
const authRoutes = require('./routes/authRoutes');

// Bind models
swaggerJWT.bindModel(userRoutes, 'User');
swaggerJWT.bindModel(postRoutes, 'Post');

// Public routes (no authentication required)
app.use('/auth', authRoutes);

// Protected routes (require JWT token)
app.use('/api/users', authenticateJWT, userRoutes);
app.use('/api/posts', authenticateJWT, postRoutes);

// Public health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Protected endpoint example
app.get('/api/profile', authenticateJWT, (req, res) => {
    res.json({
        user: req.user,
        message: 'This is a protected endpoint'
    });
});

// ============================================
// How to Use JWT in Swagger UI
// ============================================
/*
1. Start the server: node security-example.js
2. Open Swagger UI: http://localhost:3000/docs
3. Click "Authorize" button (lock icon) at the top
4. Enter your JWT token in the format: your-jwt-token-here
   (Don't include "Bearer" prefix, Swagger adds it automatically)
5. Click "Authorize" and "Close"
6. Now all requests will include the Authorization header
7. Try the protected endpoints!

To get a token:
- POST to /auth/login with credentials
- Copy the token from the response
- Use it in the Authorize dialog
*/

// ============================================
// Start Server
// ============================================
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
    console.log('\n🔐 Security Example Server');
    console.log(`📍 Server: http://localhost:${PORT}`);
    console.log(`📖 API Docs: http://localhost:${PORT}/docs`);
    console.log('\n🔑 How to test JWT authentication:');
    console.log('1. Go to http://localhost:' + PORT + '/docs');
    console.log('2. Click the "Authorize" button (🔓 lock icon)');
    console.log('3. POST to /auth/login to get a token');
    console.log('4. Copy the token and paste it in the Authorize dialog');
    console.log('5. Try accessing protected endpoints like /api/users');
    console.log('\n📝 Test credentials:');
    console.log('   Username: john@example.com');
    console.log('   Password: password123');
});

module.exports = app;
