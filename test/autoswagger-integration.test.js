const request = require('supertest');
const express = require('express');
const autoSwagger = require('../index');

describe('autoSwagger Integration', () => {
    let app;

    beforeEach(() => {
        app = express();
    });

    describe('Basic functionality', () => {
        test('should set up complete auto-swagger functionality with default options', async () => {
            const result = autoSwagger(app);

            // Verify return object structure
            expect(result).toHaveProperty('registry');
            expect(result).toHaveProperty('config');
            expect(result).toHaveProperty('getRoutes');
            expect(result).toHaveProperty('getSpec');
            expect(typeof result.getRoutes).toBe('function');
            expect(typeof result.getSpec).toBe('function');

            // Add some routes
            app.get('/users', (req, res) => res.json([{ id: 1, name: 'John' }]));
            app.post('/users', (req, res) => res.json({ id: 2, name: 'Jane' }));

            // Test that routes were intercepted
            const routes = result.getRoutes();
            expect(routes).toHaveLength(2);
            expect(routes[0]).toEqual({ method: 'GET', path: '/users', originalPath: '/users' });
            expect(routes[1]).toEqual({ method: 'POST', path: '/users', originalPath: '/users' });

            // Test JSON endpoint
            const jsonResponse = await request(app)
                .get('/openapi.json')
                .expect(200);

            expect(jsonResponse.body.openapi).toBe('3.0.0');
            expect(jsonResponse.body.info.title).toBe('API Documentation');
            expect(jsonResponse.body.info.version).toBe('1.0.0');
            expect(jsonResponse.body.paths).toHaveProperty('/users');

            // Test Swagger UI endpoint
            const docsResponse = await request(app)
                .get('/docs');

            expect([200, 301]).toContain(docsResponse.status);
        });

        test('should work with custom configuration options', async () => {
            const options = {
                title: 'My Custom API',
                version: '2.1.0',
                docsPath: '/api-docs',
                jsonPath: '/spec.json'
            };

            const result = autoSwagger(app, options);

            // Verify configuration
            expect(result.config.title).toBe('My Custom API');
            expect(result.config.version).toBe('2.1.0');
            expect(result.config.docsPath).toBe('/api-docs');
            expect(result.config.jsonPath).toBe('/spec.json');

            // Add a route
            app.get('/test', (req, res) => res.json({ message: 'test' }));

            // Test custom JSON endpoint
            const jsonResponse = await request(app)
                .get('/spec.json')
                .expect(200);

            expect(jsonResponse.body.info.title).toBe('My Custom API');
            expect(jsonResponse.body.info.version).toBe('2.1.0');

            // Test custom docs endpoint
            const docsResponse = await request(app)
                .get('/api-docs');

            expect([200, 301]).toContain(docsResponse.status);

            // Verify default endpoints don't work
            await request(app)
                .get('/openapi.json')
                .expect(404);

            await request(app)
                .get('/docs')
                .expect(404);
        });

        test('should handle routes with parameters', async () => {
            const result = autoSwagger(app);

            app.get('/users/:id', (req, res) => res.json({ id: req.params.id }));
            app.put('/users/:id/posts/:postId', (req, res) => res.json({ updated: true }));

            const spec = result.getSpec();
            expect(spec.paths).toHaveProperty('/users/:id');
            expect(spec.paths).toHaveProperty('/users/:id/posts/:postId');

            // Verify parameters are included
            expect(spec.paths['/users/:id'].get.parameters).toHaveLength(1);
            expect(spec.paths['/users/:id'].get.parameters[0].name).toBe('id');

            expect(spec.paths['/users/:id/posts/:postId'].put.parameters).toHaveLength(2);
            expect(spec.paths['/users/:id/posts/:postId'].put.parameters[0].name).toBe('id');
            expect(spec.paths['/users/:id/posts/:postId'].put.parameters[1].name).toBe('postId');
        });
    });

    describe('Error handling and validation', () => {
        test('should throw error for invalid app parameter', () => {
            expect(() => {
                autoSwagger(null);
            }).toThrow('autoSwagger requires a valid Express application instance');

            expect(() => {
                autoSwagger({});
            }).toThrow('autoSwagger requires a valid Express application instance');

            expect(() => {
                autoSwagger('not an app');
            }).toThrow('autoSwagger requires a valid Express application instance');
        });

        test('should throw error for invalid options parameter', () => {
            expect(() => {
                autoSwagger(app, 'invalid options');
            }).toThrow('autoSwagger options must be an object');

            expect(() => {
                autoSwagger(app, 123);
            }).toThrow('autoSwagger options must be an object');
        });

        test('should handle undefined and null options gracefully', () => {
            expect(() => {
                autoSwagger(app, undefined);
            }).not.toThrow();

            expect(() => {
                autoSwagger(app, null);
            }).not.toThrow();
        });
    });

    describe('Real-world usage scenarios', () => {
        test('should work with middleware and complex routing', async () => {
            const result = autoSwagger(app, {
                title: 'Complex API',
                version: '1.0.0'
            });

            // Add middleware
            app.use(express.json());

            // Add various routes
            app.get('/health', (req, res) => res.json({ status: 'ok' }));
            app.get('/users', (req, res) => res.json([]));
            app.post('/users', (req, res) => res.status(201).json({ id: 1 }));
            app.get('/users/:id', (req, res) => res.json({ id: req.params.id }));
            app.put('/users/:id', (req, res) => res.json({ updated: true }));
            app.delete('/users/:id', (req, res) => res.status(204).send());
            app.patch('/users/:id', (req, res) => res.json({ patched: true }));

            // Test that all routes were captured
            const routes = result.getRoutes();
            expect(routes).toHaveLength(7);

            const methods = routes.map(r => r.method);
            expect(methods).toContain('GET');
            expect(methods).toContain('POST');
            expect(methods).toContain('PUT');
            expect(methods).toContain('DELETE');
            expect(methods).toContain('PATCH');

            // Test generated spec
            const spec = result.getSpec();
            const pathKeys = Object.keys(spec.paths);
            expect(pathKeys).toContain('/health');
            expect(pathKeys).toContain('/users');
            expect(pathKeys).toContain('/users/:id');

            // Test endpoints work
            const jsonResponse = await request(app)
                .get('/openapi.json')
                .expect(200);

            const responsePaths = Object.keys(jsonResponse.body.paths);
            expect(responsePaths).toContain('/health');
            expect(responsePaths).toContain('/users');
            expect(responsePaths).toContain('/users/:id');
        });

        test('should handle dynamic route registration', async () => {
            const result = autoSwagger(app);

            // Initially no routes
            expect(result.getRoutes()).toHaveLength(0);

            // Add routes dynamically
            app.get('/initial', (req, res) => res.json({ message: 'initial' }));
            expect(result.getRoutes()).toHaveLength(1);

            // Test spec reflects current routes
            let spec = result.getSpec();
            expect(spec.paths).toHaveProperty('/initial');
            expect(spec.paths).not.toHaveProperty('/dynamic');

            // Add more routes
            app.post('/dynamic', (req, res) => res.json({ message: 'dynamic' }));
            expect(result.getRoutes()).toHaveLength(2);

            // Test updated spec
            spec = result.getSpec();
            expect(spec.paths).toHaveProperty('/initial');
            expect(spec.paths).toHaveProperty('/dynamic');

            // Test JSON endpoint reflects changes
            const jsonResponse = await request(app)
                .get('/openapi.json')
                .expect(200);

            expect(jsonResponse.body.paths).toHaveProperty('/initial');
            expect(jsonResponse.body.paths).toHaveProperty('/dynamic');
        });

        test('should not interfere with normal Express functionality', async () => {
            autoSwagger(app);

            // Add routes with various handlers
            app.get('/test', (req, res) => {
                res.json({ message: 'test works' });
            });

            app.post('/echo', express.json(), (req, res) => {
                res.json({ echo: req.body });
            });

            // Test that routes work normally
            await request(app)
                .get('/test')
                .expect(200)
                .expect({ message: 'test works' });

            await request(app)
                .post('/echo')
                .send({ data: 'hello' })
                .expect(200)
                .expect({ echo: { data: 'hello' } });
        });
    });

    describe('Advanced usage', () => {
        test('should provide access to registry for advanced manipulation', () => {
            const result = autoSwagger(app);

            app.get('/test', (req, res) => res.json({}));

            // Access registry directly
            const registry = result.registry;
            expect(registry.getRoutes()).toHaveLength(1);

            // Can add routes manually to registry if needed
            registry.addRoute('POST', '/manual');
            expect(registry.getRoutes()).toHaveLength(2);

            const spec = result.getSpec();
            expect(spec.paths).toHaveProperty('/test');
            expect(spec.paths).toHaveProperty('/manual');
        });

        test('should allow multiple autoSwagger instances on different apps', () => {
            const app1 = express();
            const app2 = express();

            const result1 = autoSwagger(app1, { title: 'API 1' });
            const result2 = autoSwagger(app2, { title: 'API 2' });

            app1.get('/app1-route', (req, res) => res.json({}));
            app2.get('/app2-route', (req, res) => res.json({}));

            expect(result1.getRoutes()).toHaveLength(1);
            expect(result2.getRoutes()).toHaveLength(1);

            expect(result1.getSpec().info.title).toBe('API 1');
            expect(result2.getSpec().info.title).toBe('API 2');

            expect(result1.getSpec().paths).toHaveProperty('/app1-route');
            expect(result1.getSpec().paths).not.toHaveProperty('/app2-route');

            expect(result2.getSpec().paths).toHaveProperty('/app2-route');
            expect(result2.getSpec().paths).not.toHaveProperty('/app1-route');
        });
    });
});