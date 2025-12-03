# Express Auto-Swagger Example

This example demonstrates a realistic Express.js application structure with:
- **Separate Controllers** - Business logic in `controllers/`
- **Separate Routes** - Route definitions in `routes/`
- **Model Schemas** - OpenAPI schemas in `models/`
- **Clean Setup** - Minimal configuration in main app file

## Project Structure

```
example/
├── controllers/          # Business logic
│   ├── userController.js
│   ├── postController.js
│   └── authController.js
├── routes/              # Route definitions
│   ├── userRoutes.js
│   ├── postRoutes.js
│   └── authRoutes.js
├── models/              # OpenAPI schemas
│   ├── User.js
│   └── Post.js
└── realistic-app.js     # Main application file
```

## Installation

```bash
cd example
npm install
```

## Running the Example

```bash
npm start
```

Or directly:

```bash
node realistic-app.js
```

## Access the API

Once running, you can access:

- **API Documentation**: http://localhost:3000/docs
- **OpenAPI JSON**: http://localhost:3000/openapi.json
- **API Root**: http://localhost:3000/

## Available Endpoints

### Users API (`/api/users`)
- `GET /api/users` - Get all users
- `POST /api/users` - Create new user
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `PATCH /api/users/:id` - Partially update user
- `DELETE /api/users/:id` - Delete user

### Posts API (`/api/posts`)
- `GET /api/posts` - Get all posts
- `POST /api/posts` - Create new post
- `GET /api/posts/:id` - Get post by ID
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post

### Authentication (`/auth`)
- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `POST /auth/logout` - User logout

### Health Check
- `GET /health` - Health check endpoint

## Key Features Demonstrated

### 1. Model Auto-Loading
Models are automatically loaded from the `models/` directory:

```javascript
const swagger = autoSwagger(app, {
    modelsPath: path.join(__dirname, 'models')
});
```

### 2. Model Binding to Routers
Bind models to routers for automatic schema generation:

```javascript
const userRoutes = require('./routes/userRoutes');
swagger.bindModel(userRoutes, 'User');
app.use('/api/users', userRoutes);
```

### 3. Automatic Route Grouping
Routes are automatically grouped by their base path:
- `/api/users` routes → "Users" group
- `/api/posts` routes → "Posts" group
- `/auth` routes → "Auth" group

### 4. Controller Pattern
Business logic is separated into controllers:

```javascript
// routes/userRoutes.js
router.get('/', userController.getAllUsers);
router.post('/', userController.createUser);

// controllers/userController.js
exports.getAllUsers = (req, res) => {
    // Business logic here
};
```

## Testing the API

### Create a User
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","age":30}'
```

### Get All Users
```bash
curl http://localhost:3000/api/users
```

### Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"john@example.com","password":"password123"}'
```

## How It Works

1. **Initialize auto-swagger** with models directory
2. **Import route files** (each exports an Express Router)
3. **Bind models** to routers using `swagger.bindModel()`
4. **Mount routers** to the app with `app.use()`
5. **Auto-swagger automatically**:
   - Discovers all routes
   - Groups them by base path
   - Applies model schemas to POST/PUT/PATCH
   - Generates OpenAPI specification
   - Serves Swagger UI

## Notes

- Models use standard OpenAPI 3.0 schema format
- Controllers contain mock data for demonstration
- In production, replace mock data with database calls
- Add authentication middleware as needed
- Customize error handling for your needs
