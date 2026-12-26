const { Request, Response, NextFunction } = require('express');
const { AuditLog, Company } = require('../models');

exports.getAuditLogs = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Only owner can view audit logs' } });
    }

    const auditLogs = await AuditLog.find()
      .populate('userId', 'fullName email')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return res.status(200).json({
      success: true,
      data: {
        // The UI reads `user`; the schema field is userId.
        auditLogs: auditLogs.map((log) => ({ ...log, id: log.id || log._id, user: log.userId || null })),
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getCompanySettings = async (req, res, next) => {
  try {
    const company = await (req.user?.companyId ? Company.findOne({ _id: req.user.companyId }) : Company.findOne()).lean();
    return res.status(200).json({ success: true, data: { company } });
  } catch (error) {
    next(error);
  }
};

exports.updateCompanySettings = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Only owner can update company settings' } });
    }

    const { name, registeredAddress, contactNumber, email, website, taxRegistrationNo } = req.body;
    const company = req.user?.companyId
      ? await Company.findOne({ _id: req.user.companyId })
      : await Company.findOne();

    if (!company) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Company not found' } });
    }

    const updated = await Company.findOneAndUpdate(
      { _id: company.id },
      {
        $set: {
          name: name || company.name,
          registeredAddress: registeredAddress !== undefined ? registeredAddress : company.registeredAddress,
          contactNumber: contactNumber !== undefined ? contactNumber : company.contactNumber,
          email: email !== undefined ? email : company.email,
          website: website !== undefined ? website : company.website,
          taxRegistrationNo: taxRegistrationNo !== undefined ? taxRegistrationNo : company.taxRegistrationNo,
        },
      },
      { new: true }
    );

    return res.status(200).json({ success: true, message: 'Company settings updated successfully', data: updated });
  } catch (error) {
    next(error);
  }
};
