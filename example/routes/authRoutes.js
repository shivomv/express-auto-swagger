/**
 * Auth Routes
 * Defines all authentication endpoints
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// POST /auth/login - User login
router.post('/login', authController.login);

// POST /auth/register - User registration
router.post('/register', authController.register);

// POST /auth/logout - User logout
router.post('/logout', authController.logout);

module.exports = router;
