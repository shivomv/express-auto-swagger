# Design Document

## Overview

The express-auto-swagger package implements a middleware system that automatically generates OpenAPI 3.0 specifications by intercepting Express.js route registrations. The design follows a non-intrusive approach, hooking into Express's native routing methods to collect route information and dynamically serving both JSON specifications and Swagger UI documentation.

## Architecture

### Core Components

1. **Route Interceptor**: Hooks into Express app methods (get, post, put, delete, patch) to capture route definitions
2. **OpenAPI Generator**: Transforms collected route data into valid OpenAPI 3.0 JSON specifications
3. **Documentation Server**: Serves both the JSON specification and Swagger UI interface
4. **Configuration Manager**: Handles user-provided options and default settings

### Data Flow

```mermaid
graph TD
    A[Express App] --> B[autoSwagger Middleware]
    B --> C[Route Interceptor]
    C --> D[Route Registry]
    D --> E[OpenAPI Generator]
    E --> F[JSON Endpoint]
    E --> G[Swagger UI Endpoint]
    A --> H[Normal Route Handlers]
```

## Components and Interfaces

### Main Export Function

```javascript
function autoSwagger(app, options = {})
```

**Parameters:**
- `app`: Express application instance
- `options`: Configuration object with optional properties:
  - `title`: API title (default: "API Documentation")
  - `version`: API version (default: "1.0.0")
  - `docsPath`: Swagger UI path (default: "/docs")
  - `jsonPath`: OpenAPI JSON path (default: "/openapi.json")

### Route Interceptor

The interceptor wraps Express's native HTTP method functions:

```javascript
const originalMethods = {
  get: app.get.bind(app),
  post: app.post.bind(app),
  put: app.put.bind(app),
  delete: app.delete.bind(app),
  patch: app.patch.bind(app)
};
```

Each wrapped method:
1. Captures the route path and HTTP method
2. Stores route information in the registry
3. Calls the original Express method

### Route Registry

Internal data structure to store discovered routes:

```javascript
const routes = [
  {
    method: 'GET',
    path: '/users',
    originalPath: '/users'
  },
  {
    method: 'POST', 
    path: '/users',
    originalPath: '/users'
  }
];
```

### OpenAPI Generator

Transforms the route registry into OpenAPI 3.0 specification:

```javascript
function generateOpenAPISpec(routes, config) {
  return {
    openapi: "3.0.0",
    info: {
      title: config.title,
      version: config.version
    },
    paths: transformRoutesToPaths(routes)
  };
}
```

## Data Models

### Configuration Object

```javascript
{
  title: String,        // API documentation title
  version: String,      // API version
  docsPath: String,     // Swagger UI endpoint path
  jsonPath: String      // OpenAPI JSON endpoint path
}
```

### Route Entry

```javascript
{
  method: String,       // HTTP method (GET, POST, etc.)
  path: String,         // Express route path
  originalPath: String  // Original path for reference
}
```

### OpenAPI Specification Structure

```javascript
{
  openapi: "3.0.0",
  info: {
    title: String,
    version: String
  },
  paths: {
    "/route-path": {
      "method": {
        responses: {
          "200": {
            description: "Success"
          }
        }
      }
    }
  }
}
```

## Error Handling

### Route Interception Errors
- Gracefully handle cases where Express methods are already wrapped
- Provide fallback behavior if route interception fails
- Log warnings for unsupported route patterns

### OpenAPI Generation Errors
- Validate route data before generating specification
- Handle malformed route paths gracefully
- Provide default responses for routes without explicit documentation

### Middleware Errors
- Catch and handle errors in JSON endpoint generation
- Provide error responses for malformed requests
- Ensure Swagger UI serves even if some routes have issues

### Configuration Errors
- Validate configuration options on initialization
- Provide meaningful error messages for invalid configurations
- Use sensible defaults for missing or invalid options

## Testing Strategy

### Unit Tests
- Test route interception functionality with mock Express apps
- Verify OpenAPI specification generation with various route configurations
- Test configuration option handling and validation
- Verify error handling for edge cases

### Integration Tests
- Test complete middleware functionality with real Express applications
- Verify Swagger UI serves correctly at configured endpoints
- Test JSON endpoint returns valid OpenAPI specifications
- Verify compatibility with different Express versions

### Example Application Tests
- Automated tests for the example application
- Verify documentation endpoints are accessible
- Test that generated documentation matches expected routes
- Performance tests for route interception overhead

### Package Tests
- Test NPM package installation and import
- Verify package.json configuration and dependencies
- Test CommonJS and ES module compatibility
- Validate published package structure

## Implementation Considerations

### Performance
- Minimize overhead during route registration
- Cache generated OpenAPI specifications when possible
- Lazy-load Swagger UI assets
- Optimize route registry data structure for fast lookups

### Compatibility
- Support Express.js versions 4.x and above
- Ensure compatibility with common Express middleware
- Handle different route definition patterns (string paths, regex, etc.)
- Support both CommonJS and ES module imports

### Security
- Sanitize route paths in OpenAPI output
- Prevent information leakage in error messages
- Allow disabling documentation endpoints in production
- Validate user-provided configuration options

### Extensibility
- Design for future enhancement with route parameter detection
- Allow for custom OpenAPI specification extensions
- Support for additional HTTP methods if needed
- Pluggable response schema generation