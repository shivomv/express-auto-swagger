const express = require('express');
const autoSwagger = require('../index.js');

const app = express();

// Initialize express-auto-swagger with default settings
autoSwagger(app);

// Add some simple routes
app.get('/users', (req, res) => res.json([{ id: 1, name: 'John' }]));
app.post('/users', (req, res) => res.json({ id: 2, name: 'Jane' }));
app.get('/users/:id', (req, res) => res.json({ id: req.params.id, name: 'User' }));

// Start server only if this file is run directly
if (require.main === module) {
    app.listen(3005, () => {
        console.log('🚀 Minimal example running on port 3005');
        console.log('📖 Docs at http://localhost:3005/docs');
        console.log('📄 JSON at http://localhost:3005/openapi.json');
    });
}

module.exports = app;