/**
 * User Controller
 * Handles all user-related business logic
 */

// Mock database
const users = [
    { id: 1, name: 'John Doe', email: 'john@example.com', age: 30, role: 'admin' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', age: 25, role: 'user' }
];

let nextId = 3;

// Get all users
exports.getAllUsers = (req, res) => {
    const { limit = 10, offset = 0 } = req.query;
    const paginatedUsers = users.slice(offset, offset + parseInt(limit));
    
    res.json({
        data: paginatedUsers,
        total: users.length,
        limit: parseInt(limit),
        offset: parseInt(offset)
    });
};

// Get user by ID
exports.getUserById = (req, res) => {
    const user = users.find(u => u.id === parseInt(req.params.id));
    
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
};

// Create new user
exports.createUser = (req, res) => {
    const newUser = {
        id: nextId++,
        name: req.body.name,
        email: req.body.email,
        age: req.body.age,
        role: req.body.role || 'user',
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    res.status(201).json(newUser);
};

// Update user
exports.updateUser = (req, res) => {
    const userIndex = users.findIndex(u => u.id === parseInt(req.params.id));
    
    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    users[userIndex] = {
        ...users[userIndex],
        ...req.body,
        id: users[userIndex].id, // Preserve ID
        updatedAt: new Date().toISOString()
    };
    
    res.json(users[userIndex]);
};

// Partially update user
exports.patchUser = (req, res) => {
    const userIndex = users.findIndex(u => u.id === parseInt(req.params.id));
    
    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    users[userIndex] = {
        ...users[userIndex],
        ...req.body,
        id: users[userIndex].id,
        updatedAt: new Date().toISOString()
    };
    
    res.json(users[userIndex]);
};

// Delete user
exports.deleteUser = (req, res) => {
    const userIndex = users.findIndex(u => u.id === parseInt(req.params.id));
    
    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    users.splice(userIndex, 1);
    res.status(204).send();
};
