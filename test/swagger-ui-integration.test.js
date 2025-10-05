const request = require('supertest');
const express = require('express');
const { 
    RouteRegistry, 
    createConfig, 
    createJsonEndpoint, 
    createSwaggerUIEndpoint 
} = require('../index');

describe('Swagger UI Integration', () => {
    let app;
    let registry;
    let config;

    beforeEach(() => {
        app = express();
        registry = new RouteRegistry();
        config = createConfig({
            title: 'Test API',
            version: '1.0.0'
        });
    });

    test('should create working Swagger UI when swagger-ui-express is available', async () => {
        registry.addRoute('get', '/users');
        
        createJsonEndpoint(app, registry, config);
        const swaggerResult = createSwaggerUIEndpoint(app, config);

        // Test that JSON endpoint works
        const jsonResponse = await request(app)
            .get('/openapi.json')
            .expect(200);

        expect(jsonResponse.body.paths).toHaveProperty('/users');

        // Test that docs endpoint exists
        const docsResponse = await request(app)
            .get('/docs');

        // swagger-ui-express is available in our test environment
        expect(swaggerResult).toBe(true);
        expect([200, 301]).toContain(docsResponse.status);
    });

    test('should handle different endpoint configurations', async () => {
        const customConfig = createConfig({
            docsPath: '/api-documentation',
            jsonPath: '/openapi-spec.json'
        });

        registry.addRoute('post', '/data');
        
        createJsonEndpoint(app, registry, customConfig);
        const swaggerResult = createSwaggerUIEndpoint(app, customConfig);

        // JSON endpoint should work
        await request(app)
            .get('/openapi-spec.json')
            .expect(200);

        // Docs endpoint should work with swagger-ui-express
        const response = await request(app)
            .get('/api-documentation');

        expect(swaggerResult).toBe(true);
        expect([200, 301]).toContain(response.status);
    });

    test('should handle trailing slash redirect correctly', async () => {
        createSwaggerUIEndpoint(app, config);

        // Test redirect behavior
        const response = await request(app)
            .get('/docs');

        if (response.status === 301) {
            expect(response.headers.location).toBe('/docs/');
            
            // Follow the redirect
            const redirectResponse = await request(app)
                .get('/docs/');
            expect(redirectResponse.status).toBe(200);
        } else {
            expect(response.status).toBe(200);
        }
    });
});