const request = require('supertest');

describe('Example Applications', () => {
    describe('Basic Example (app.js)', () => {
        let app;

        beforeAll(() => {
            // Suppress console output during tests
            jest.spyOn(console, 'log').mockImplementation();
            app = require('../example/app.js');
        });

        afterAll(() => {
            console.log.mockRestore();
        });

        test('should serve health endpoint', async () => {
            const response = await request(app)
                .get('/health')
                .expect(200);

            expect(response.body).toHaveProperty('status', 'ok');
            expect(response.body).toHaveProperty('timestamp');
            expect(response.body).toHaveProperty('uptime');
        });

        test('should serve users endpoints', async () => {
            // Get all users
            const usersResponse = await request(app)
                .get('/users')
                .expect(200);

            expect(usersResponse.body.success).toBe(true);
            expect(usersResponse.body.data).toBeInstanceOf(Array);
            expect(usersResponse.body.count).toBeGreaterThan(0);

            // Get specific user
            await request(app)
                .get('/users/1')
                .expect(200);

            // Create new user
            const newUserResponse = await request(app)
                .post('/users')
                .send({
                    name: 'Test User',
                    email: 'test@example.com',
                    age: 25
                })
                .expect(201);

            expect(newUserResponse.body.success).toBe(true);
            expect(newUserResponse.body.data).toHaveProperty('id');
            expect(newUserResponse.body.data.name).toBe('Test User');
        });

        test('should serve posts endpoints', async () => {
            const response = await request(app)
                .get('/posts')
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data).toBeInstanceOf(Array);
        });

        test('should serve nested resource endpoints', async () => {
            const response = await request(app)
                .get('/users/1/posts')
                .expect(200);

            expect(response.body.success).toBe(true);
            expect(response.body.data).toBeInstanceOf(Array);
        });

        test('should serve OpenAPI JSON', async () => {
            const response = await request(app)
                .get('/openapi.json')
                .expect(200);

            expect(response.body).toHaveProperty('openapi', '3.0.0');
            expect(response.body).toHaveProperty('info');
            expect(response.body.info.title).toBe('My API');
            expect(response.body.info.version).toBe('1.0.0');
            expect(response.body).toHaveProperty('paths');

            // Check that some expected paths are present
            expect(response.body.paths).toHaveProperty('/health');
            expect(response.body.paths).toHaveProperty('/users');
            expect(response.body.paths).toHaveProperty('/users/:id');
            expect(response.body.paths).toHaveProperty('/posts');
        });

        test('should serve Swagger UI', async () => {
            const response = await request(app)
                .get('/docs');

            // Should either be 200 (direct) or 301 (redirect)
            expect([200, 301]).toContain(response.status);
        });

        test('should handle 404 for unknown endpoints', async () => {
            const response = await request(app)
                .get('/nonexistent')
                .expect(404);

            expect(response.body.success).toBe(false);
            expect(response.body.error).toBe('Endpoint not found');
        });
    });

    describe('Advanced Example (advanced-example.js)', () => {
        let app;

        beforeAll(() => {
            jest.spyOn(console, 'log').mockImplementation();
            app = require('../example/advanced-example.js');
        });

        afterAll(() => {
            console.log.mockRestore();
        });

        test('should use custom configuration', async () => {
            const response = await request(app)
                .get('/api/openapi.json')
                .expect(200);

            expect(response.body.info.title).toBe('Advanced API Example');
            expect(response.body.info.version).toBe('2.1.0');
        });

        test('should serve versioned API endpoints', async () => {
            // Test v1 endpoint
            const v1Response = await request(app)
                .get('/api/v1/users')
                .expect(200);

            expect(v1Response.body.version).toBe('v1');

            // Test v2 endpoint
            const v2Response = await request(app)
                .get('/api/v2/users')
                .expect(200);

            expect(v2Response.body.version).toBe('v2');
            expect(v2Response.body).toHaveProperty('pagination');
        });

        test('should serve complex nested routes', async () => {
            const response = await request(app)
                .get('/organizations/1/teams/2/members')
                .expect(200);

            expect(response.body.organizationId).toBe('1');
            expect(response.body.teamId).toBe('2');
            expect(response.body.members).toBeInstanceOf(Array);
        });

        test('should handle search with query parameters', async () => {
            const response = await request(app)
                .get('/search?q=test&type=user&limit=5')
                .expect(200);

            expect(response.body.query).toBe('test');
            expect(response.body.type).toBe('user');
            expect(response.body.limit).toBe(5);
        });

        test('should serve different content types', async () => {
            // XML endpoint
            const xmlResponse = await request(app)
                .get('/data/xml')
                .expect(200);

            expect(xmlResponse.headers['content-type']).toContain('application/xml');

            // CSV endpoint
            const csvResponse = await request(app)
                .get('/data/csv')
                .expect(200);

            expect(csvResponse.headers['content-type']).toContain('text/csv');
        });

        test('should serve authentication endpoints', async () => {
            const response = await request(app)
                .post('/auth/login')
                .send({
                    username: 'testuser',
                    password: 'testpass'
                })
                .expect(200);

            expect(response.body).toHaveProperty('token');
            expect(response.body).toHaveProperty('user');
            expect(response.body).toHaveProperty('expiresIn');
        });

        test('should serve custom docs path', async () => {
            const response = await request(app)
                .get('/api-docs');

            expect([200, 301]).toContain(response.status);
        });
    });

    describe('Minimal Example (minimal-example.js)', () => {
        let app;

        beforeAll(() => {
            jest.spyOn(console, 'log').mockImplementation();
            app = require('../example/minimal-example.js');
        });

        afterAll(() => {
            console.log.mockRestore();
        });

        test('should work with minimal configuration', async () => {
            const response = await request(app)
                .get('/users')
                .expect(200);

            expect(response.body).toBeInstanceOf(Array);
            expect(response.body[0]).toHaveProperty('id', 1);
            expect(response.body[0]).toHaveProperty('name', 'John');
        });

        test('should serve default OpenAPI JSON', async () => {
            const response = await request(app)
                .get('/openapi.json')
                .expect(200);

            expect(response.body).toHaveProperty('openapi', '3.0.0');
            expect(response.body.info.title).toBe('API Documentation');
            expect(response.body.info.version).toBe('1.0.0');
            expect(response.body.paths).toHaveProperty('/users');
        });

        test('should serve default docs path', async () => {
            const response = await request(app)
                .get('/docs');

            expect([200, 301]).toContain(response.status);
        });

        test('should handle route parameters', async () => {
            const response = await request(app)
                .get('/users/123')
                .expect(200);

            expect(response.body.id).toBe('123');
            expect(response.body.name).toBe('User');
        });
    });

    describe('Example Integration', () => {
        test('should demonstrate different configuration options', () => {
            // This test verifies that all examples can be required without errors
            expect(() => require('../example/app.js')).not.toThrow();
            expect(() => require('../example/advanced-example.js')).not.toThrow();
            expect(() => require('../example/minimal-example.js')).not.toThrow();
        });
    });
});