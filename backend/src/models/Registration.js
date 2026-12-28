const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: true,
      trim: true,
    },
    contactPerson: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
    },
    registeredAddress: {
      type: String,
      trim: true,
    },
    expectedUsers: {
      type: Number,
      default: 1,
    },
    remarks: {
      type: String,
    },
    status: {
      type: String,
      enum: ['PENDING', 'CONTACTED', 'APPROVED', 'REJECTED'],
      default: 'PENDING',
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Registration', registrationSchema);
