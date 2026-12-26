const { verifyAccessToken } = require('../utils/jwt');
const { Company } = require('../models');

exports.authenticateToken = async (req, res, next) => {
  let token = req.cookies?.accessToken;

  if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      error: { code: 401, message: 'Authentication required. No token provided.' },
    });
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = payload;

    // Check business account status for non-SuperAdmin users
    if (req.user.role !== 'SUPER_ADMIN' && req.user.companyId) {
      const company = await Company.findById(req.user.companyId);
      if (!company || company.status !== 'ACTIVE') {
        const statusStr = company ? company.status.toLowerCase() : 'inactive';
        return res.status(403).json({
          success: false,
          error: { code: 403, message: `Business account is currently ${statusStr}. Access is blocked.` },
        });
      }
    }

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: { code: 401, message: 'Invalid or expired access token.' },
    });
  }
};
