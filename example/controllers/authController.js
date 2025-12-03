/**
 * Auth Controller
 * Handles authentication and authorization
 */

// Mock user database
const users = [
    { id: 1, name: 'John Doe', email: 'john@example.com', password: 'password123', role: 'admin' }
];

let nextId = 2;

// Login
exports.login = (req, res) => {
    const { username, password } = req.body;
    
    // Find user by email or username
    const user = users.find(u => u.email === username || u.name === username);
    
    if (!user || user.password !== password) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Generate mock JWT token
    const token = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${Buffer.from(JSON.stringify({ id: user.id })).toString('base64')}.signature`;
    
    res.json({
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    });
};

// Register
exports.register = (req, res) => {
    const { name, email, password, age } = req.body;
    
    // Check if user already exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
        return res.status(400).json({ error: 'User already exists' });
    }
    
    // Create new user
    const newUser = {
        id: nextId++,
        name,
        email,
        password, // In real app, hash this!
        age,
        role: 'user',
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    
    // Generate token
    const token = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${Buffer.from(JSON.stringify({ id: newUser.id })).toString('base64')}.signature`;
    
    res.status(201).json({
        token,
        user: {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role
        }
    });
};

// Logout
exports.logout = (req, res) => {
    res.json({ message: 'Logged out successfully' });
};
