const Registration = require('../models/Registration');

exports.createRegistration = async (req, res, next) => {
  try {
    const { companyName, contactPerson, email, phone, registeredAddress, expectedUsers, remarks } = req.body;

    if (!companyName || !contactPerson || !email || !phone) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'Please provide all required fields (companyName, contactPerson, email, phone)' }
      });
    }

    // Prevent duplicate registrations that are currently under process
    const existingReq = await Registration.findOne({
      $or: [{ email }, { companyName }, { phone }],
      status: { $in: ['PENDING', 'CONTACTED'] }
    });

    if (existingReq) {
      if (existingReq.phone === phone) {
        return res.status(400).json({
          success: false,
          error: { code: 400, message: 'This mobile number is already under process for registration. Please wait for approval.' }
        });
      }
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'A registration request for this email or company is already under process.' }
      });
    }

    // Check if the phone number is already actively used by an existing business
    const { Company } = require('../models/Company');
    const existingCompany = await Company.findOne({ contactNumber: phone });
    if (existingCompany) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'This mobile number is already registered to an existing business account.' }
      });
    }

    const registration = await Registration.create({
      companyName,
      contactPerson,
      email,
      phone,
      registeredAddress,
      expectedUsers,
      remarks,
    });

    res.status(201).json({
      success: true,
      data: registration,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllRegistrations = async (req, res, next) => {
  try {
    const registrations = await Registration.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: registrations.length,
      data: registrations,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateRegistrationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['PENDING', 'CONTACTED', 'APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'Invalid status provided' }
      });
    }

    const registration = await Registration.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!registration) {
      return res.status(404).json({
        success: false,
        error: { code: 404, message: 'Registration request not found' }
      });
    }

    res.status(200).json({
      success: true,
      data: registration,
    });
  } catch (error) {
    next(error);
  }
};
