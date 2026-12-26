const { Router } = require('express');
const { login, logout, getCurrentUser, changePassword, refreshToken } = require('../../controllers/auth.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');

const router = Router();

router.post('/login', login);
router.post('/logout', logout);
router.post('/refresh-token', refreshToken);
router.get('/me', authenticateToken, getCurrentUser);
router.post('/change-password', authenticateToken, changePassword);

module.exports = router;
