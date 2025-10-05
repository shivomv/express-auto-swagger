const { 
    createConfig, 
    generateOpenAPISpec, 
    transformRoutesToPaths,
    RouteRegistry 
} = require('../index');

describe('createConfig', () => {
    test('should use default values when no options provided', () => {
        const config = createConfig();
        
        expect(config).toEqual({
            title: 'API Documentation',
            version: '1.0.0',
            docsPath: '/docs',
            jsonPath: '/openapi.json'
        });
    });

    test('should use provided options', () => {
        const options = {
            title: 'My API',
            version: '2.0.0',
            docsPath: '/api-docs',
            jsonPath: '/api.json'
        };
        
        const config = createConfig(options);
        expect(config).toEqual(options);
    });

    test('should merge provided options with defaults', () => {
        const options = {
            title: 'Custom API',
            version: '1.5.0'
        };
        
        const config = createConfig(options);
        expect(config).toEqual({
            title: 'Custom API',
            version: '1.5.0',
            docsPath: '/docs',
            jsonPath: '/openapi.json'
        });
    });

    test('should handle empty object', () => {
        const config = createConfig({});
        
        expect(config).toEqual({
            title: 'API Documentation',
            version: '1.0.0',
            docsPath: '/docs',
            jsonPath: '/openapi.json'
        });
    });
});

describe('transformRoutesToPaths', () => {
    test('should transform simple routes to OpenAPI paths', () => {
        const routes = [
            { method: 'GET', path: '/users', originalPath: '/users' },
            { method: 'POST', path: '/users', originalPath: '/users' }
        ];

        const paths = transformRoutesToPaths(routes);

        expect(paths).toEqual({
            '/users': {
                get: {
                    summary: 'GET /users',
                    responses: {
                        '200': { description: 'Success' },
                        '400': { description: 'Bad Request' },
                        '500': { description: 'Internal Server Error' }
                    }
                },
                post: {
                    summary: 'POST /users',
                    responses: {
                        '200': { description: 'Success' },
                        '400': { description: 'Bad Request' },
                        '500': { description: 'Internal Server Error' }
                    }
                }
            }
        });
    });

    test('should handle routes with parameters', () => {
        const routes = [
            { method: 'GET', path: '/users/:id', originalPath: '/users/:id' },
            { method: 'PUT', path: '/users/:id/posts/:postId', originalPath: '/users/:id/posts/:postId' }
        ];

        const paths = transformRoutesToPaths(routes);

        expect(paths['/users/:id'].get.parameters).toEqual([
            {
                name: 'id',
                in: 'path',
                required: true,
                schema: { type: 'string' }
            }
        ]);

        expect(paths['/users/:id/posts/:postId'].put.parameters).toEqual([
            {
                name: 'id',
                in: 'path',
                required: true,
                schema: { type: 'string' }
            },
            {
                name: 'postId',
                in: 'path',
                required: true,
                schema: { type: 'string' }
            }
        ]);
    });

    test('should handle multiple paths', () => {
        const routes = [
            { method: 'GET', path: '/users', originalPath: '/users' },
            { method: 'GET', path: '/posts', originalPath: '/posts' },
            { method: 'DELETE', path: '/users/:id', originalPath: '/users/:id' }
        ];

        const paths = transformRoutesToPaths(routes);

        expect(Object.keys(paths)).toEqual(['/users', '/posts', '/users/:id']);
        expect(paths['/users']).toHaveProperty('get');
        expect(paths['/posts']).toHaveProperty('get');
        expect(paths['/users/:id']).toHaveProperty('delete');
    });

    test('should handle empty routes array', () => {
        const paths = transformRoutesToPaths([]);
        expect(paths).toEqual({});
    });

    test('should handle all HTTP methods', () => {
        const routes = [
            { method: 'GET', path: '/test', originalPath: '/test' },
            { method: 'POST', path: '/test', originalPath: '/test' },
            { method: 'PUT', path: '/test', originalPath: '/test' },
            { method: 'DELETE', path: '/test', originalPath: '/test' },
            { method: 'PATCH', path: '/test', originalPath: '/test' }
        ];

        const paths = transformRoutesToPaths(routes);

        expect(paths['/test']).toHaveProperty('get');
        expect(paths['/test']).toHaveProperty('post');
        expect(paths['/test']).toHaveProperty('put');
        expect(paths['/test']).toHaveProperty('delete');
        expect(paths['/test']).toHaveProperty('patch');
    });
});

describe('generateOpenAPISpec', () => {
    test('should generate valid OpenAPI 3.0 specification', () => {
        const routes = [
            { method: 'GET', path: '/users', originalPath: '/users' },
            { method: 'POST', path: '/users', originalPath: '/users' }
        ];

        const config = {
            title: 'Test API',
            version: '1.0.0'
        };

        const spec = generateOpenAPISpec(routes, config);

        expect(spec).toEqual({
            openapi: '3.0.0',
            info: {
                title: 'Test API',
                version: '1.0.0',
                description: 'API documentation generated automatically by express-auto-swagger'
            },
            paths: {
                '/users': {
                    get: {
                        summary: 'GET /users',
                        responses: {
                            '200': { description: 'Success' },
                            '400': { description: 'Bad Request' },
                            '500': { description: 'Internal Server Error' }
                        }
                    },
                    post: {
                        summary: 'POST /users',
                        responses: {
                            '200': { description: 'Success' },
                            '400': { description: 'Bad Request' },
                            '500': { description: 'Internal Server Error' }
                        }
                    }
                }
            }
        });
    });

    test('should handle empty routes', () => {
        const config = {
            title: 'Empty API',
            version: '1.0.0'
        };

        const spec = generateOpenAPISpec([], config);

        expect(spec.openapi).toBe('3.0.0');
        expect(spec.info.title).toBe('Empty API');
        expect(spec.paths).toEqual({});
    });

    test('should include route parameters in specification', () => {
        const routes = [
            { method: 'GET', path: '/users/:id', originalPath: '/users/:id' }
        ];

        const config = {
            title: 'Test API',
            version: '1.0.0'
        };

        const spec = generateOpenAPISpec(routes, config);

        expect(spec.paths['/users/:id'].get.parameters).toEqual([
            {
                name: 'id',
                in: 'path',
                required: true,
                schema: { type: 'string' }
            }
        ]);
    });

    test('should use config values in info section', () => {
        const routes = [];
        const config = {
            title: 'Custom API Title',
            version: '2.1.0'
        };

        const spec = generateOpenAPISpec(routes, config);

        expect(spec.info.title).toBe('Custom API Title');
        expect(spec.info.version).toBe('2.1.0');
        expect(spec.info.description).toBe('API documentation generated automatically by express-auto-swagger');
    });
});

describe('Integration: RouteRegistry with OpenAPI Generation', () => {
    test('should generate spec from registry routes', () => {
        const registry = new RouteRegistry();
        registry.addRoute('get', '/users');
        registry.addRoute('post', '/users');
        registry.addRoute('get', '/users/:id');

        const config = createConfig({
            title: 'Integration Test API',
            version: '1.0.0'
        });

        const spec = generateOpenAPISpec(registry.getRoutes(), config);

        expect(spec.info.title).toBe('Integration Test API');
        expect(Object.keys(spec.paths)).toEqual(['/users', '/users/:id']);
        expect(spec.paths['/users']).toHaveProperty('get');
        expect(spec.paths['/users']).toHaveProperty('post');
        expect(spec.paths['/users/:id']).toHaveProperty('get');
        expect(spec.paths['/users/:id'].get.parameters).toHaveLength(1);
    });
});