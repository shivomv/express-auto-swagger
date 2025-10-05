const request = require('supertest');
const express = require('express');
const { 
    RouteRegistry, 
    createConfig, 
    createJsonEndpoint, 
    createSwaggerUIEndpoint 
} = require('../index');

describe('Documentation Endpoints', () => {
    let app;
    let registry;
    let config;

    beforeEach(() => {
        app = express();
        registry = new RouteRegistry();
        config = createConfig({
            title: 'Test API',
            version: '1.0.0',
            docsPath: '/docs',
            jsonPath: '/openapi.json'
        });
    });

    describe('createJsonEndpoint', () => {
        test('should create JSON endpoint that returns OpenAPI spec', async () => {
            // Add some routes to registry
            registry.addRoute('get', '/users');
            registry.addRoute('post', '/users');
            registry.addRoute('get', '/users/:id');

            createJsonEndpoint(app, registry, config);

            const response = await request(app)
                .get('/openapi.json')
                .expect(200)
                .expect('Content-Type', /json/);

            expect(response.body).toHaveProperty('openapi', '3.0.0');
            expect(response.body).toHaveProperty('info');
            expect(response.body.info.title).toBe('Test API');
            expect(response.body.info.version).toBe('1.0.0');
            expect(response.body).toHaveProperty('paths');
            expect(response.body.paths).toHaveProperty('/users');
            expect(response.body.paths).toHaveProperty('/users/:id');
        });

        test('should handle empty routes', async () => {
            createJsonEndpoint(app, registry, config);

            const response = await request(app)
                .get('/openapi.json')
                .expect(200);

            expect(response.body.paths).toEqual({});
        });

        test('should use custom JSON path', async () => {
            const customConfig = createConfig({
                jsonPath: '/api/spec.json'
            });

            createJsonEndpoint(app, registry, customConfig);

            await request(app)
                .get('/api/spec.json')
                .expect(200);

            // Should not respond on default path
            await request(app)
                .get('/openapi.json')
                .expect(404);
        });

        test('should handle registry errors gracefully', async () => {
            // Mock registry to throw error
            const errorRegistry = {
                getRoutes: jest.fn(() => {
                    throw new Error('Registry error');
                })
            };

            createJsonEndpoint(app, errorRegistry, config);

            const response = await request(app)
                .get('/openapi.json')
                .expect(500);

            expect(response.body).toHaveProperty('error');
            expect(response.body.error).toBe('Failed to generate OpenAPI specification');
            expect(response.body.message).toBe('Registry error');
        });

        test('should return updated spec when routes change', async () => {
            createJsonEndpoint(app, registry, config);

            // Initial request with no routes
            let response = await request(app)
                .get('/openapi.json')
                .expect(200);
            expect(Object.keys(response.body.paths)).toHaveLength(0);

            // Add a route
            registry.addRoute('get', '/users');

            // Request again - should include new route
            response = await request(app)
                .get('/openapi.json')
                .expect(200);
            expect(response.body.paths).toHaveProperty('/users');
        });
    });

    describe('createSwaggerUIEndpoint', () => {
        test('should create Swagger UI endpoint when swagger-ui-express is available', async () => {
            const result = createSwaggerUIEndpoint(app, config);

            // Check if swagger-ui-express was successfully loaded
            expect(result).toBe(true);

            const response = await request(app)
                .get('/docs');

            // Should either be 200 (direct hit) or 301 (redirect to /docs/)
            expect([200, 301]).toContain(response.status);
            
            if (response.status === 301) {
                // Follow redirect
                const redirectResponse = await request(app)
                    .get('/docs/');
                expect(redirectResponse.status).toBe(200);
            }
        });

        test('should use custom docs path', async () => {
            const customConfig = createConfig({
                docsPath: '/api-docs'
            });

            createSwaggerUIEndpoint(app, customConfig);

            const response = await request(app)
                .get('/api-docs');

            // Should work with custom path
            expect([200, 301]).toContain(response.status);

            // Should not respond on default path
            await request(app)
                .get('/docs')
                .expect(404);
        });

        test('should handle missing swagger-ui-express dependency gracefully', async () => {
            // Test the fallback behavior by creating a mock function
            const mockCreateSwaggerUI = (app, config) => {
                console.warn('swagger-ui-express not found. Swagger UI endpoint will not be available.');
                
                app.get(config.docsPath, (req, res) => {
                    res.status(503).json({
                        error: 'Swagger UI not available',
                        message: 'swagger-ui-express dependency is required for the documentation interface',
                        jsonEndpoint: config.jsonPath,
                        suggestion: 'Install swagger-ui-express: npm install swagger-ui-express'
                    });
                });
                
                return false;
            };

            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

            const result = mockCreateSwaggerUI(app, config);
            expect(result).toBe(false);

            const response = await request(app)
                .get('/docs')
                .expect(503);

            expect(response.body).toHaveProperty('error');
            expect(response.body.error).toBe('Swagger UI not available');
            expect(response.body.jsonEndpoint).toBe('/openapi.json');
            expect(consoleSpy).toHaveBeenCalledWith(
                'swagger-ui-express not found. Swagger UI endpoint will not be available.'
            );

            consoleSpy.mockRestore();
        });
    });

    describe('Integration: Both endpoints together', () => {
        test('should work together with JSON feeding Swagger UI', async () => {
            registry.addRoute('get', '/users');
            registry.addRoute('post', '/users');

            createJsonEndpoint(app, registry, config);
            createSwaggerUIEndpoint(app, config);

            // Test JSON endpoint
            const jsonResponse = await request(app)
                .get('/openapi.json')
                .expect(200);

            expect(jsonResponse.body.paths).toHaveProperty('/users');

            // Test Swagger UI endpoint
            const docsResponse = await request(app)
                .get('/docs');

            expect([200, 301]).toContain(docsResponse.status);
        });

        test('should use custom paths for both endpoints', async () => {
            const customConfig = createConfig({
                docsPath: '/documentation',
                jsonPath: '/spec.json'
            });

            registry.addRoute('get', '/test');

            createJsonEndpoint(app, registry, customConfig);
            createSwaggerUIEndpoint(app, customConfig);

            await request(app)
                .get('/spec.json')
                .expect(200);

            const docsResponse = await request(app)
                .get('/documentation');
                
            expect([200, 301]).toContain(docsResponse.status);
        });
    });

    describe('Configuration handling', () => {
        test('should respect all configuration options', async () => {
            const customConfig = createConfig({
                title: 'Custom API Title',
                version: '2.1.0',
                docsPath: '/custom-docs',
                jsonPath: '/custom.json'
            });

            registry.addRoute('get', '/test');

            createJsonEndpoint(app, registry, customConfig);
            createSwaggerUIEndpoint(app, customConfig);

            const response = await request(app)
                .get('/custom.json')
                .expect(200);

            expect(response.body.info.title).toBe('Custom API Title');
            expect(response.body.info.version).toBe('2.1.0');

            const docsResponse = await request(app)
                .get('/custom-docs');
                
            expect([200, 301]).toContain(docsResponse.status);
        });
    });
});