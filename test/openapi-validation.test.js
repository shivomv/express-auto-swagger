const { generateOpenAPISpec, RouteRegistry, createConfig } = require('../index');

describe('OpenAPI Specification Validation', () => {
    test('should generate specification with required OpenAPI 3.0 fields', () => {
        const registry = new RouteRegistry();
        registry.addRoute('get', '/users');
        registry.addRoute('post', '/users');
        
        const config = createConfig({
            title: 'Validation Test API',
            version: '1.0.0'
        });

        const spec = generateOpenAPISpec(registry.getRoutes(), config);

        // Validate required OpenAPI 3.0 fields
        expect(spec).toHaveProperty('openapi');
        expect(spec.openapi).toBe('3.0.0');
        
        expect(spec).toHaveProperty('info');
        expect(spec.info).toHaveProperty('title');
        expect(spec.info).toHaveProperty('version');
        
        expect(spec).toHaveProperty('paths');
        expect(typeof spec.paths).toBe('object');
    });

    test('should generate valid path objects', () => {
        const registry = new RouteRegistry();
        registry.addRoute('get', '/users/:id');
        
        const config = createConfig();
        const spec = generateOpenAPISpec(registry.getRoutes(), config);

        const pathObj = spec.paths['/users/:id'];
        expect(pathObj).toHaveProperty('get');
        
        const operation = pathObj.get;
        expect(operation).toHaveProperty('summary');
        expect(operation).toHaveProperty('responses');
        expect(operation).toHaveProperty('parameters');
        
        // Validate responses structure
        expect(operation.responses).toHaveProperty('200');
        expect(operation.responses['200']).toHaveProperty('description');
        
        // Validate parameters structure
        expect(Array.isArray(operation.parameters)).toBe(true);
        expect(operation.parameters[0]).toHaveProperty('name');
        expect(operation.parameters[0]).toHaveProperty('in');
        expect(operation.parameters[0]).toHaveProperty('required');
        expect(operation.parameters[0]).toHaveProperty('schema');
    });

    test('should handle complex route patterns', () => {
        const registry = new RouteRegistry();
        registry.addRoute('get', '/api/v1/users/:userId/posts/:postId/comments');
        
        const config = createConfig();
        const spec = generateOpenAPISpec(registry.getRoutes(), config);

        const operation = spec.paths['/api/v1/users/:userId/posts/:postId/comments'].get;
        expect(operation.parameters).toHaveLength(2);
        expect(operation.parameters[0].name).toBe('userId');
        expect(operation.parameters[1].name).toBe('postId');
    });

    test('should generate JSON-serializable specification', () => {
        const registry = new RouteRegistry();
        registry.addRoute('get', '/users');
        registry.addRoute('post', '/users');
        registry.addRoute('put', '/users/:id');
        
        const config = createConfig({
            title: 'JSON Test API',
            version: '1.0.0'
        });

        const spec = generateOpenAPISpec(registry.getRoutes(), config);

        // Should be able to serialize and parse without errors
        expect(() => {
            const json = JSON.stringify(spec);
            const parsed = JSON.parse(json);
            expect(parsed).toEqual(spec);
        }).not.toThrow();
    });

    test('should handle special characters in paths', () => {
        const registry = new RouteRegistry();
        registry.addRoute('get', '/api/users-list');
        registry.addRoute('post', '/api/user_data');
        
        const config = createConfig();
        const spec = generateOpenAPISpec(registry.getRoutes(), config);

        expect(spec.paths).toHaveProperty('/api/users-list');
        expect(spec.paths).toHaveProperty('/api/user_data');
        expect(spec.paths['/api/users-list']).toHaveProperty('get');
        expect(spec.paths['/api/user_data']).toHaveProperty('post');
    });
});