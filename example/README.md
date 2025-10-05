# express-auto-swagger Examples

This directory contains example applications demonstrating different usage patterns of express-auto-swagger.

## Examples

### 1. Basic Example (`app.js`)
A comprehensive example showing typical REST API patterns with users and posts.

**Features demonstrated:**
- Default configuration
- CRUD operations
- Route parameters
- Different HTTP methods (GET, POST, PUT, DELETE, PATCH)
- Nested resources
- Error handling
- JSON responses

**Run:**
```bash
npm start
# or
node app.js
```

**Access:**
- Server: http://localhost:3000
- Documentation: http://localhost:3000/docs
- OpenAPI JSON: http://localhost:3000/openapi.json

### 2. Advanced Example (`advanced-example.js`)
Shows advanced features and custom configuration options.

**Features demonstrated:**
- Custom configuration (title, version, paths)
- API versioning with routers
- Complex nested routes
- Query parameters
- Different response formats (JSON, XML, CSV)
- Authentication endpoints
- Dynamic route registration
- Registry access for advanced usage

**Run:**
```bash
node advanced-example.js
```

**Access:**
- Server: http://localhost:3001
- Documentation: http://localhost:3001/api-docs
- OpenAPI JSON: http://localhost:3001/api/openapi.json

### 3. Minimal Example (`minimal-example.js`)
The simplest possible setup with just a few lines of code.

**Features demonstrated:**
- Minimal configuration
- Basic routes
- Zero-config setup

**Run:**
```bash
node minimal-example.js
```

**Access:**
- Server: http://localhost:3002
- Documentation: http://localhost:3002/docs
- OpenAPI JSON: http://localhost:3002/openapi.json

## Installation

Before running the examples, make sure to install dependencies:

```bash
# From the example directory
npm install

# Or from the root directory
npm install
```

## Usage Patterns

### Basic Usage
```javascript
const express = require('express');
const autoSwagger = require('express-auto-swagger');

const app = express();

// Initialize with defaults
autoSwagger(app);

// Add your routes
app.get('/users', (req, res) => res.json([]));

app.listen(3000);
```

### Custom Configuration
```javascript
const express = require('express');
const autoSwagger = require('express-auto-swagger');

const app = express();

// Initialize with custom options
const result = autoSwagger(app, {
    title: 'My API',
    version: '1.0.0',
    docsPath: '/api-docs',
    jsonPath: '/spec.json'
});

// Access configuration and registry
console.log('Config:', result.config);
console.log('Routes:', result.getRoutes());

app.listen(3000);
```

### Advanced Usage
```javascript
const express = require('express');
const autoSwagger = require('express-auto-swagger');

const app = express();

// Initialize
const swagger = autoSwagger(app, {
    title: 'Advanced API',
    version: '2.0.0'
});

// Add routes
app.get('/users', handler);

// Access registry for advanced features
const routes = swagger.getRoutes();
const spec = swagger.getSpec();

// Add routes dynamically
setTimeout(() => {
    app.get('/dynamic', handler);
    console.log('New route count:', swagger.getRoutes().length);
}, 1000);

app.listen(3000);
```

## Testing the Examples

### Manual Testing
1. Start any example server
2. Visit the Swagger UI URL in your browser
3. Try the interactive API documentation
4. Make requests using the "Try it out" buttons

### Using curl
```bash
# Test basic endpoints
curl http://localhost:3000/health
curl http://localhost:3000/users
curl -X POST http://localhost:3000/users -H "Content-Type: application/json" -d '{"name":"Test","email":"test@example.com"}'

# Get OpenAPI specification
curl http://localhost:3000/openapi.json

# Test with parameters
curl http://localhost:3000/users/1
curl "http://localhost:3000/posts?userId=1"
```

### Using HTTPie
```bash
# Install HTTPie: pip install httpie

# Test endpoints
http GET localhost:3000/health
http GET localhost:3000/users
http POST localhost:3000/users name="Test User" email="test@example.com"

# Get OpenAPI spec
http GET localhost:3000/openapi.json
```

## Key Features Demonstrated

1. **Zero Configuration**: Works out of the box with sensible defaults
2. **Custom Configuration**: Title, version, and endpoint paths
3. **Route Discovery**: Automatically captures all Express routes
4. **Parameter Detection**: Extracts route parameters for documentation
5. **Multiple HTTP Methods**: GET, POST, PUT, DELETE, PATCH support
6. **Nested Routes**: Complex route patterns with multiple parameters
7. **Dynamic Updates**: Routes added after initialization are captured
8. **Error Handling**: Graceful handling of edge cases
9. **Registry Access**: Advanced usage through returned object
10. **Standards Compliance**: Valid OpenAPI 3.0 specifications

## Troubleshooting

### Common Issues

**Documentation not showing routes:**
- Make sure routes are defined AFTER calling `autoSwagger()`
- Check that the routes are actually being hit by making requests

**Swagger UI not loading:**
- Ensure `swagger-ui-express` is installed: `npm install swagger-ui-express`
- Check the console for any error messages

**Custom paths not working:**
- Verify paths start with `/`
- Ensure paths don't conflict with existing routes

**Routes not appearing in real-time:**
- The OpenAPI JSON is generated dynamically on each request
- Refresh the Swagger UI page to see new routes

### Getting Help

If you encounter issues:
1. Check the console output for warnings or errors
2. Verify your Express routes work without express-auto-swagger
3. Test the OpenAPI JSON endpoint directly
4. Review the examples for similar usage patterns

## Next Steps

After trying these examples:
1. Integrate express-auto-swagger into your own Express application
2. Customize the configuration for your needs
3. Explore the advanced features like registry access
4. Consider adding request/response schemas for richer documentation