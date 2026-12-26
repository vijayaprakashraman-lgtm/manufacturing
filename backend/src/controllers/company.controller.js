const { Request, Response, NextFunction } = require('express');
const { Company, AuditLog } = require('../models');

exports.getCompanyProfile = async (req, res, next) => {
  try {
    let company = await Company.findOne();

    if (!company) {
      company = await Company.create({
        name: 'Villzone Manufacturing Ltd',
        code: 'VILLZONE-01',
        registeredAddress: '100 Industrial Parkway, Chemical Zone',
        contactNumber: '+1 (555) 382-9000',
        email: 'corporate@villzone.com',
        website: 'https://villzone.com',
        taxRegistrationNo: 'TAX-US-998231',
        status: 'ACTIVE',
      });
    }

    return res.status(200).json({
      success: true,
      data: company,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateCompanyProfile = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Only owner can update company profile' } });
    }

    const { name, code, logoUrl, registeredAddress, contactNumber, email, website, taxRegistrationNo, status } = req.body;

    let company = await Company.findOne();

    if (!company) {
      company = await Company.create({
        name: name || 'Villzone Manufacturing Ltd',
        code: code || 'VILLZONE-01',
        logoUrl,
        registeredAddress,
        contactNumber,
        email,
        website,
        taxRegistrationNo,
        status: status || 'ACTIVE',
      });
    } else {
      company = await Company.findOneAndUpdate(
        { _id: company.id },
        {
          $set: {
            ...(name && { name }),
            ...(code && { code }),
            ...(logoUrl !== undefined && { logoUrl }),
            ...(registeredAddress !== undefined && { registeredAddress }),
            ...(contactNumber !== undefined && { contactNumber }),
            ...(email !== undefined && { email }),
            ...(website !== undefined && { website }),
            ...(taxRegistrationNo !== undefined && { taxRegistrationNo }),
            ...(status && { status }),
          },
        },
        { new: true }
      );
    }

    if (company) {
      await AuditLog.create({
        userId: req.user.userId,
        action: 'UPDATE_COMPANY_PROFILE',
        entity: 'Company',
        entityId: company.id,
        details: 'Updated company profile details',
        ipAddress: req.ip || req.socket?.remoteAddress,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Company profile updated successfully',
      data: company,
    });
  } catch (error) {
    next(error);
  }
};
