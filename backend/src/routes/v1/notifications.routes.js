const { Router } = require('express');
const { getNotifications, getUnreadCount, markAsRead } = require('../../controllers/notifications.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/', getNotifications);
router.get('/unread-count', getUnreadCount);
router.post('/:id/read', markAsRead);

module.exports = router;
