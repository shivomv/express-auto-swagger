/**
 * User Routes
 * Defines all user-related endpoints
 */

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// GET /api/users - Get all users
router.get('/', userController.getAllUsers);

// GET /api/users/:id - Get user by ID
router.get('/:id', userController.getUserById);

// POST /api/users - Create new user
router.post('/', userController.createUser);

// PUT /api/users/:id - Update user (full update)
router.put('/:id', userController.updateUser);

// PATCH /api/users/:id - Update user (partial update)
router.patch('/:id', userController.patchUser);

// DELETE /api/users/:id - Delete user
router.delete('/:id', userController.deleteUser);

module.exports = router;
