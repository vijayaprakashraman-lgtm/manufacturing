const { Router } = require('express');
const {
  getLocations,
  getLocationById,
  createLocation,
  updateLocation,
  toggleLocationStatus,
  deleteLocation,
  getCentralFactory,
} = require('../../controllers/location.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { requireRoles } = require('../../middleware/rbac.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/central-factory', getCentralFactory);
router.get('/', getLocations);
router.get('/:id', getLocationById);
router.post('/', requireRoles(['SUPER_ADMIN', 'OWNER_ADMIN']), createLocation);
router.put('/:id', requireRoles(['SUPER_ADMIN', 'OWNER_ADMIN']), updateLocation);
router.patch('/:id/status', requireRoles(['SUPER_ADMIN', 'OWNER_ADMIN']), toggleLocationStatus);
router.delete('/:id', requireRoles(['SUPER_ADMIN', 'OWNER_ADMIN']), deleteLocation);

module.exports = router;
