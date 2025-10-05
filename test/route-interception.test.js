const { RouteRegistry, createRouteInterceptor } = require('../index');

describe('RouteRegistry', () => {
    let registry;

    beforeEach(() => {
        registry = new RouteRegistry();
    });

    test('should initialize with empty routes array', () => {
        expect(registry.getRoutes()).toEqual([]);
    });

    test('should add route with correct method and path', () => {
        registry.addRoute('get', '/users');
        
        const routes = registry.getRoutes();
        expect(routes).toHaveLength(1);
        expect(routes[0]).toEqual({
            method: 'GET',
            path: '/users',
            originalPath: '/users'
        });
    });

    test('should convert method to uppercase', () => {
        registry.addRoute('post', '/users');
        
        const routes = registry.getRoutes();
        expect(routes[0].method).toBe('POST');
    });

    test('should add multiple routes', () => {
        registry.addRoute('get', '/users');
        registry.addRoute('post', '/users');
        registry.addRoute('put', '/users/:id');
        
        const routes = registry.getRoutes();
        expect(routes).toHaveLength(3);
        expect(routes[0].method).toBe('GET');
        expect(routes[1].method).toBe('POST');
        expect(routes[2].method).toBe('PUT');
        expect(routes[2].path).toBe('/users/:id');
    });

    test('should clear all routes', () => {
        registry.addRoute('get', '/users');
        registry.addRoute('post', '/users');
        
        expect(registry.getRoutes()).toHaveLength(2);
        
        registry.clear();
        expect(registry.getRoutes()).toHaveLength(0);
    });
});

describe('createRouteInterceptor', () => {
    let mockApp;
    let registry;
    let originalMethods;

    beforeEach(() => {
        registry = new RouteRegistry();
        
        // Create mock Express app
        mockApp = {
            get: jest.fn(),
            post: jest.fn(),
            put: jest.fn(),
            delete: jest.fn(),
            patch: jest.fn()
        };

        // Store original methods for verification
        originalMethods = {
            get: mockApp.get,
            post: mockApp.post,
            put: mockApp.put,
            delete: mockApp.delete,
            patch: mockApp.patch
        };
    });

    test('should wrap all HTTP methods', () => {
        createRouteInterceptor(mockApp, registry);
        
        // Verify methods are wrapped (functions should be different)
        expect(mockApp.get).not.toBe(originalMethods.get);
        expect(mockApp.post).not.toBe(originalMethods.post);
        expect(mockApp.put).not.toBe(originalMethods.put);
        expect(mockApp.delete).not.toBe(originalMethods.delete);
        expect(mockApp.patch).not.toBe(originalMethods.patch);
    });

    test('should intercept GET route registration', () => {
        createRouteInterceptor(mockApp, registry);
        
        const handler = jest.fn();
        mockApp.get('/users', handler);
        
        // Verify route was registered
        const routes = registry.getRoutes();
        expect(routes).toHaveLength(1);
        expect(routes[0]).toEqual({
            method: 'GET',
            path: '/users',
            originalPath: '/users'
        });
        
        // Verify original method was called
        expect(originalMethods.get).toHaveBeenCalledWith('/users', handler);
    });

    test('should intercept POST route registration', () => {
        createRouteInterceptor(mockApp, registry);
        
        const handler = jest.fn();
        mockApp.post('/users', handler);
        
        const routes = registry.getRoutes();
        expect(routes).toHaveLength(1);
        expect(routes[0].method).toBe('POST');
        expect(originalMethods.post).toHaveBeenCalledWith('/users', handler);
    });

    test('should handle multiple handlers', () => {
        createRouteInterceptor(mockApp, registry);
        
        const middleware = jest.fn();
        const handler = jest.fn();
        mockApp.get('/users', middleware, handler);
        
        // Verify route was registered
        const routes = registry.getRoutes();
        expect(routes).toHaveLength(1);
        
        // Verify original method was called with all handlers
        expect(originalMethods.get).toHaveBeenCalledWith('/users', middleware, handler);
    });

    test('should handle routes with parameters', () => {
        createRouteInterceptor(mockApp, registry);
        
        const handler = jest.fn();
        mockApp.get('/users/:id', handler);
        
        const routes = registry.getRoutes();
        expect(routes[0].path).toBe('/users/:id');
    });

    test('should handle all HTTP methods', () => {
        createRouteInterceptor(mockApp, registry);
        
        const handler = jest.fn();
        mockApp.get('/users', handler);
        mockApp.post('/users', handler);
        mockApp.put('/users/:id', handler);
        mockApp.delete('/users/:id', handler);
        mockApp.patch('/users/:id', handler);
        
        const routes = registry.getRoutes();
        expect(routes).toHaveLength(5);
        expect(routes.map(r => r.method)).toEqual(['GET', 'POST', 'PUT', 'DELETE', 'PATCH']);
    });

    test('should handle missing methods gracefully', () => {
        const incompleteApp = {
            get: jest.fn(),
            post: jest.fn()
            // missing put, delete, patch
        };
        
        expect(() => {
            createRouteInterceptor(incompleteApp, registry);
        }).not.toThrow();
        
        // Should still work for available methods
        incompleteApp.get('/test', jest.fn());
        expect(registry.getRoutes()).toHaveLength(1);
    });
});