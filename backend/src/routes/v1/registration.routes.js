const { Router } = require('express');
const {
  createRegistration,
  getAllRegistrations,
  updateRegistrationStatus,
} = require('../../controllers/registrationController');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { requireSuperAdmin } = require('../../middleware/rbac.middleware');

const router = Router();

// Public route for anyone to register their interest
router.post('/', createRegistration);

// Protected routes (Super Admin only)
router.use(authenticateToken);
router.use(requireSuperAdmin);

router.get('/', getAllRegistrations);
router.patch('/:id/status', updateRegistrationStatus);

module.exports = router;
