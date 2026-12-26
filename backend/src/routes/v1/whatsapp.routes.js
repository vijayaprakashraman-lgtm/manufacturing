const { Router } = require('express');
const { getWhatsAppContacts, createWhatsAppContact, getWhatsAppTemplates, sendWhatsAppMessage, getWhatsAppMessages } = require('../../controllers/whatsapp.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { requireRoles } = require('../../middleware/rbac.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/contacts', getWhatsAppContacts);
router.post('/contacts', createWhatsAppContact);
router.get('/templates', getWhatsAppTemplates);
router.get('/messages', getWhatsAppMessages);
router.post('/messages/send', sendWhatsAppMessage);

module.exports = router;
