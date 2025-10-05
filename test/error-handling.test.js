const express = require('express');
const { 
    RouteRegistry, 
    createConfig, 
    createRouteInterceptor,
    generateOpenAPISpec,
    transformRoutesToPaths
} = require('../index');

describe('Error Handling and Edge Cases', () => {
    let app;
    let registry;

    beforeEach(() => {
        app = express();
        registry = new RouteRegistry();
    });

    describe('RouteRegistry error handling', () => {
        test('should handle invalid method parameter', () => {
            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
            
            registry.addRoute(null, '/test');
            registry.addRoute(undefined, '/test');
            registry.addRoute(123, '/test');
            registry.addRoute('', '/test');
            
            expect(registry.getRoutes()).toHaveLength(0);
            expect(consoleSpy).toHaveBeenCalledTimes(4);
            
            consoleSpy.mockRestore();
        });

        test('should handle invalid path parameter', () => {
            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
            
            registry.addRoute('GET', null);
            registry.addRoute('GET', undefined);
            registry.addRoute('GET', '');
            
            expect(registry.getRoutes()).toHaveLength(0);
            expect(consoleSpy).toHaveBeenCalledTimes(3);
            
            consoleSpy.mockRestore();
        });

        test('should prevent duplicate routes', () => {
            registry.addRoute('GET', '/users');
            registry.addRoute('GET', '/users'); // Duplicate
            registry.addRoute('get', '/users'); // Same but different case
            
            expect(registry.getRoutes()).toHaveLength(1);
        });

        test('should handle non-string paths by converting them', () => {
            registry.addRoute('GET', 123);
            registry.addRoute('POST', /\/regex/);
            
            const routes = registry.getRoutes();
            expect(routes).toHaveLength(2);
            expect(routes[0].path).toBe('123');
            expect(routes[1].path).toBe('/\\/regex/');
        });

        test('should return copy of routes to prevent external modification', () => {
            registry.addRoute('GET', '/test');
            
            const routes1 = registry.getRoutes();
            const routes2 = registry.getRoutes();
            
            routes1.push({ method: 'POST', path: '/fake' });
            
            expect(routes2).toHaveLength(1);
            expect(registry.getRoutes()).toHaveLength(1);
        });

        test('should provide utility methods', () => {
            registry.addRoute('GET', '/users');
            registry.addRoute('POST', '/users');
            
            expect(registry.hasRoute('GET', '/users')).toBe(true);
            expect(registry.hasRoute('DELETE', '/users')).toBe(false);
            expect(registry.getRouteCount()).toBe(2);
        });
    });

    describe('createConfig error handling', () => {
        test('should handle invalid option types', () => {
            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
            
            const config = createConfig({
                title: 123,
                version: [],
                docsPath: {},
                jsonPath: null
            });
            
            expect(config.title).toBe('API Documentation');
            expect(config.version).toBe('1.0.0');
            expect(config.docsPath).toBe('/docs');
            expect(config.jsonPath).toBe('/openapi.json');
            
            expect(consoleSpy).toHaveBeenCalledTimes(3); // null is handled differently
            consoleSpy.mockRestore();
        });

        test('should ensure paths start with slash', () => {
            const config = createConfig({
                docsPath: 'docs',
                jsonPath: 'api.json'
            });
            
            expect(config.docsPath).toBe('/docs');
            expect(config.jsonPath).toBe('/api.json');
        });

        test('should handle conflicting paths', () => {
            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
            
            const config = createConfig({
                docsPath: '/same',
                jsonPath: '/same'
            });
            
            expect(config.docsPath).toBe('/same');
            expect(config.jsonPath).toBe('/same.json');
            expect(consoleSpy).toHaveBeenCalledWith(
                'express-auto-swagger: docsPath and jsonPath cannot be the same, adjusting jsonPath'
            );
            
            consoleSpy.mockRestore();
        });

        test('should handle configuration creation errors', () => {
            const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
            
            // Mock a scenario that would cause an error
            const originalStartsWith = String.prototype.startsWith;
            String.prototype.startsWith = function() {
                throw new Error('Mock error');
            };
            
            const config = createConfig({ docsPath: '/test' });
            
            expect(config).toEqual({
                title: 'API Documentation',
                version: '1.0.0',
                docsPath: '/docs',
                jsonPath: '/openapi.json'
            });
            
            expect(consoleSpy).toHaveBeenCalledWith(
                'express-auto-swagger: Error creating configuration:', 'Mock error'
            );
            
            // Restore original method
            String.prototype.startsWith = originalStartsWith;
            consoleSpy.mockRestore();
        });
    });

    describe('createRouteInterceptor error handling', () => {
        test('should handle invalid path types gracefully', () => {
            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
            
            createRouteInterceptor(app, registry);
            
            // These should throw Express errors, but not break our registry
            expect(() => app.get(null, () => {})).toThrow();
            expect(() => app.get(undefined, () => {})).toThrow();
            
            // Empty string is actually valid in Express, but we don't register it
            app.get('', () => {});
            
            // Valid path should work
            app.get('/test', () => {});
            
            const routes = registry.getRoutes();
            const testRoutes = routes.filter(r => r.path === '/test');
            expect(testRoutes).toHaveLength(1); // Only valid path registered
            consoleSpy.mockRestore();
        });

        test('should handle regex paths', () => {
            createRouteInterceptor(app, registry);
            
            app.get(/\/api\/.*/, () => {});
            
            const routes = registry.getRoutes();
            // Filter out any internal routes that might be added
            const apiRoutes = routes.filter(r => r.path.includes('api'));
            expect(apiRoutes).toHaveLength(1);
            expect(apiRoutes[0].path).toBe('/\\/api\\/.*/');
        });

        test('should handle route registration errors', () => {
            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
            
            // Mock registry to throw error
            const errorRegistry = {
                addRoute: jest.fn(() => {
                    throw new Error('Registry error');
                })
            };
            
            createRouteInterceptor(app, errorRegistry);
            
            // This should not break the application
            app.get('/test', () => {});
            
            expect(consoleSpy).toHaveBeenCalledWith(
                expect.stringContaining('express-auto-swagger: Failed to register route GET /test:'),
                'Registry error'
            );
            
            consoleSpy.mockRestore();
        });

        test('should handle missing HTTP methods on app', () => {
            const incompleteApp = {
                get: jest.fn(),
                // Missing other methods
            };
            
            expect(() => {
                createRouteInterceptor(incompleteApp, registry);
            }).not.toThrow();
            
            // Should still work for available methods
            incompleteApp.get('/test', () => {});
            expect(registry.getRoutes()).toHaveLength(1);
        });
    });

    describe('transformRoutesToPaths error handling', () => {
        test('should handle invalid routes array', () => {
            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
            
            let paths = transformRoutesToPaths(null);
            expect(paths).toEqual({});
            
            paths = transformRoutesToPaths(undefined);
            expect(paths).toEqual({});
            
            paths = transformRoutesToPaths('not an array');
            expect(paths).toEqual({});
            
            expect(consoleSpy).toHaveBeenCalledTimes(3);
            consoleSpy.mockRestore();
        });

        test('should handle invalid route objects', () => {
            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
            
            const invalidRoutes = [
                null,
                undefined,
                'string',
                123,
                { method: 'GET' }, // Missing path
                { path: '/test' }, // Missing method
                { method: '', path: '/test' }, // Empty method
                { method: 'INVALID', path: '/test' } // Invalid method
            ];
            
            const paths = transformRoutesToPaths(invalidRoutes);
            expect(paths).toEqual({});
            
            expect(consoleSpy).toHaveBeenCalledTimes(8);
            consoleSpy.mockRestore();
        });

        test('should handle parameter parsing errors', () => {
            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
            
            // Mock String.match to throw error
            const originalMatch = String.prototype.match;
            String.prototype.match = function() {
                throw new Error('Match error');
            };
            
            const routes = [{ method: 'GET', path: '/users/:id' }];
            const paths = transformRoutesToPaths(routes);
            
            expect(paths['/users/:id']).toBeDefined();
            expect(paths['/users/:id'].get).toBeDefined();
            expect(paths['/users/:id'].get.parameters).toBeUndefined();
            
            expect(consoleSpy).toHaveBeenCalledWith(
                'express-auto-swagger: Failed to parse parameters for path "/users/:id":', 'Match error'
            );
            
            // Restore original method
            String.prototype.match = originalMatch;
            consoleSpy.mockRestore();
        });

        test('should handle route processing errors', () => {
            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
            
            // Create a route that will cause an error during processing
            const routes = [
                { method: 'GET', path: '/valid' },
                { 
                    get method() { throw new Error('Method error'); },
                    path: '/error'
                }
            ];
            
            const paths = transformRoutesToPaths(routes);
            
            expect(paths['/valid']).toBeDefined();
            expect(paths['/error']).toBeUndefined();
            
            expect(consoleSpy).toHaveBeenCalledWith(
                'express-auto-swagger: Failed to process route at index 1:', 'Method error'
            );
            
            consoleSpy.mockRestore();
        });
    });

    describe('generateOpenAPISpec error handling', () => {
        test('should handle invalid config parameter', () => {
            const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
            
            let spec = generateOpenAPISpec([], null);
            expect(spec.info.title).toBe('API Documentation');
            expect(spec.info.description).toBe('Error occurred while generating API documentation');
            
            spec = generateOpenAPISpec([], undefined);
            expect(spec.info.title).toBe('API Documentation');
            
            expect(consoleSpy).toHaveBeenCalledTimes(2);
            consoleSpy.mockRestore();
        });

        test('should handle missing routes gracefully', () => {
            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
            
            const config = { title: 'Test', version: '1.0.0' };
            
            let spec = generateOpenAPISpec(null, config);
            expect(spec.paths).toEqual({});
            
            spec = generateOpenAPISpec(undefined, config);
            expect(spec.paths).toEqual({});
            
            expect(consoleSpy).toHaveBeenCalledTimes(2);
            consoleSpy.mockRestore();
        });

        test('should handle config with missing required fields', () => {
            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
            
            const spec = generateOpenAPISpec([], {});
            
            expect(spec.info.title).toBe('API Documentation');
            expect(spec.info.version).toBe('1.0.0');
            
            expect(consoleSpy).toHaveBeenCalledWith(
                'express-auto-swagger: Generated spec missing required info fields'
            );
            
            consoleSpy.mockRestore();
        });

        test('should return fallback spec on critical errors', () => {
            const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
            
            // Create a config that will cause an error during processing
            const badConfig = {
                get title() { throw new Error('Title error'); },
                version: '1.0.0'
            };
            
            const spec = generateOpenAPISpec([], badConfig);
            
            expect(spec.openapi).toBe('3.0.0');
            expect(spec.info.title).toBe('API Documentation');
            expect(spec.info.description).toBe('Error occurred while generating API documentation');
            expect(spec.paths).toEqual({});
            
            expect(consoleSpy).toHaveBeenCalledWith(
                'express-auto-swagger: Failed to generate OpenAPI specification:', 'Title error'
            );
            
            consoleSpy.mockRestore();
        });
    });
});