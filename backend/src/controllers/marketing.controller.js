const { Request, Response, NextFunction } = require('express');
const { MarketingProspect, Customer, MarketingVisit, MarketingDailyReport, Company, Employee, ProspectStatus, VisitOutcome } = require('../models');

exports.getProspects = async (req, res, next) => {
  try {
    const { employeeId } = req.query;
    const query = {};
    if (employeeId) query.employeeId = employeeId;

    // Marketing employees only ever see their own activity.
    if (req.user?.role === 'MARKETING_EMPLOYEE') {
      const own = await Employee.findOne({ userId: req.user.userId }).select('_id').lean();
      query.employeeId = own?.id || own?._id || 'none';
    }

    const prospects = await MarketingProspect.find(query)
      .populate('locationId', 'name')
      .populate('areaId', 'areaName')
      .populate('employeeId', 'fullName employeeId')
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({
      success: true,
      data: { prospects: prospects.map((prospect) => ({ ...prospect, id: prospect.id || prospect._id })) },
    });
  } catch (error) {
    next(error);
  }
};

exports.createProspect = async (req, res, next) => {
  try {
    const { shopName, contactPerson, mobileNumber, email, address, locationId, notes, employeeId } = req.body;
    if (!shopName || !locationId || !mobileNumber) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Shop name, location, and mobile number are required' } });
    }

    let assignedEmployeeId = employeeId || null;
    if (req.user?.role === 'MARKETING_EMPLOYEE') {
      const own = await Employee.findOne({ userId: req.user.userId }).select('_id').lean();
      assignedEmployeeId = own?.id || own?._id || null;
    }
    if (assignedEmployeeId) {
      const assignedEmployee = await Employee.findOne({ $or: [{ _id: assignedEmployeeId }, { id: assignedEmployeeId }] });
      if (!assignedEmployee || assignedEmployee.category !== 'MARKETING_EMPLOYEE') {
        return res.status(400).json({ success: false, error: { code: 400, message: 'Prospects can only be assigned to a Marketing Employee' } });
      }
    }

    // Derive the next code from the highest existing sequence: a count-based
    // code collides after any deletion and returns a 409.
    const yearPrefix = `PROS-${new Date().getFullYear()}-`;
    const yearProspects = await MarketingProspect.find({ prospectCode: { $regex: `^${yearPrefix}` } })
      .select('prospectCode')
      .lean();
    const lastSequence = yearProspects.reduce((max, prospect) => {
      const sequence = parseInt(String(prospect.prospectCode).slice(yearPrefix.length), 10);
      return Number.isFinite(sequence) && sequence > max ? sequence : max;
    }, 0);
    const prospectCode = `${yearPrefix}${String(lastSequence + 1).padStart(4, '0')}`;
    const companyId = req.user?.companyId || (await Company.findOne())?.id || null;

    const prospect = await MarketingProspect.create({
      prospectCode,
      shopName,
      contactPerson,
      mobileNumber,
      email,
      address,
      locationId,
      status: 'NEW',
      notes,
      employeeId: assignedEmployeeId,
      companyId,
    });

    return res.status(201).json({ success: true, message: 'Prospect registered successfully', data: prospect });
  } catch (error) {
    next(error);
  }
};

exports.convertProspectToCustomer = async (req, res, next) => {
  try {
    const { id } = req.params;
    const prospect = await MarketingProspect.findOne({ $or: [{ _id: id }, { id }] });
    if (!prospect) return res.status(404).json({ success: false, error: { code: 404, message: 'Prospect not found' } });

    const existing = await Customer.findOne({ mobileNumber: prospect.mobileNumber || '' });
    if (existing) {
      await MarketingProspect.updateOne({ _id: prospect.id }, { status: 'CONVERTED' });
      return res.status(200).json({ success: true, message: 'Prospect linked to existing customer record', data: existing });
    }

    const yearPrefix = `CUST-${new Date().getFullYear()}-`;
    const yearCustomers = await Customer.find({ customerCode: { $regex: `^${yearPrefix}` } })
      .select('customerCode')
      .lean();
    const lastSequence = yearCustomers.reduce((max, customer) => {
      const sequence = parseInt(String(customer.customerCode).slice(yearPrefix.length), 10);
      return Number.isFinite(sequence) && sequence > max ? sequence : max;
    }, 0);
    const customerCode = `${yearPrefix}${String(lastSequence + 1).padStart(4, '0')}`;
    const companyId = req.user?.companyId || (await Company.findOne())?.id || null;

    const customer = await Customer.create({
      customerCode,
      customerName: prospect.shopName,
      contactPerson: prospect.contactPerson,
      mobileNumber: prospect.mobileNumber,
      email: prospect.email,
      billingAddress: prospect.address,
      companyId,
    });

    await MarketingProspect.updateOne({ _id: prospect.id }, { status: 'CONVERTED' });

    return res.status(201).json({ success: true, message: 'Prospect successfully converted to customer', data: customer });
  } catch (error) {
    next(error);
  }
};

exports.getVisits = async (req, res, next) => {
  try {
    const { employeeId } = req.query;
    const query = {};
    if (employeeId) query.employeeId = employeeId;
    if (req.user?.role === 'MARKETING_EMPLOYEE') {
      const own = await Employee.findOne({ userId: req.user.userId }).select('_id').lean();
      query.employeeId = own?.id || own?._id || 'none';
    }

    const visits = await MarketingVisit.find(query)
      .populate('employeeId', 'fullName')
      .populate('locationId', 'name')
      .populate('prospectId', 'shopName')
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: { visits: visits.map((visit) => ({ ...visit, id: visit.id || visit._id })) } });
  } catch (error) {
    next(error);
  }
};

exports.createVisit = async (req, res, next) => {
  try {
    const { employeeId, locationId, prospectId, shopName, purpose, outcome, notes } = req.body;
    if (!employeeId || !locationId || !shopName) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Employee, location, and shop name are required' } });
    }

    const employee = await Employee.findOne({ $or: [{ _id: employeeId }, { id: employeeId }] });
    if (!employee || employee.category !== 'MARKETING_EMPLOYEE') {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Visits can only be recorded for a Marketing Employee' } });
    }

    const count = await MarketingVisit.countDocuments();
    const visitNumber = `VST-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const companyId = req.user?.companyId || (await Company.findOne())?.id || null;

    const visit = await MarketingVisit.create({
      visitNumber,
      employeeId,
      locationId,
      prospectId: prospectId || null,
      shopName,
      purpose: purpose || 'NEW_SHOP_INTRODUCTION',
      outcome: outcome ? (outcome ) : 'INTERESTED',
      notes,
      companyId,
    });

    return res.status(201).json({ success: true, message: 'Field visit recorded successfully', data: visit });
  } catch (error) {
    next(error);
  }
};

exports.getDailyReports = async (req, res, next) => {
  try {
    const { employeeId } = req.query;
    const query = {};
    if (employeeId) query.employeeId = employeeId;
    if (req.user?.role === 'MARKETING_EMPLOYEE') {
      const own = await Employee.findOne({ userId: req.user.userId }).select('_id').lean();
      query.employeeId = own?.id || own?._id || 'none';
    }

    const reports = await MarketingDailyReport.find(query)
      .populate('employeeId', 'fullName')
      .populate('locationId', 'name')
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: { reports: reports.map((report) => ({ ...report, id: report.id || report._id })) } });
  } catch (error) {
    next(error);
  }
};

exports.createDailyReport = async (req, res, next) => {
  try {
    const { employeeId, locationId, plannedVisits, completedVisits, newProspects, ordersGenerated, notes } = req.body;
    if (!employeeId || !locationId) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Employee and location are required' } });
    }

    const employee = await Employee.findOne({ $or: [{ _id: employeeId }, { id: employeeId }] });
    if (!employee || employee.category !== 'MARKETING_EMPLOYEE') {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Reports can only be submitted for a Marketing Employee' } });
    }

    const companyId = req.user?.companyId || (await Company.findOne())?.id || null;

    const report = await MarketingDailyReport.create({
      employeeId,
      locationId,
      plannedVisits: plannedVisits ? parseInt(plannedVisits, 10) : 5,
      completedVisits: completedVisits ? parseInt(completedVisits, 10) : 0,
      newProspects: newProspects ? parseInt(newProspects, 10) : 0,
      ordersGenerated: ordersGenerated ? parseInt(ordersGenerated, 10) : 0,
      notes,
      status: 'SUBMITTED',
      companyId,
    });

    return res.status(201).json({ success: true, message: 'Daily activity report submitted successfully', data: report });
  } catch (error) {
    next(error);
  }
};

exports.getMarketingOverview = async (req, res, next) => {
  try {
    const employeeQuery = { category: 'MARKETING_EMPLOYEE' };
    if (req.user?.role !== 'SUPER_ADMIN' && req.user?.companyId) {
      employeeQuery.companyId = req.user.companyId;
    }
    // A marketing employee only ever sees their own numbers.
    if (req.user?.role === 'MARKETING_EMPLOYEE') {
      employeeQuery.userId = req.user.userId;
    }

    const marketingEmployees = await Employee.find(employeeQuery).sort({ fullName: 1 }).lean();
    const employeeIds = marketingEmployees.map((emp) => emp.id || emp._id);

    const [prospectStats, visitStats, reportStats] = await Promise.all([
      MarketingProspect.aggregate([
        { $match: { employeeId: { $in: employeeIds } } },
        {
          $group: {
            _id: '$employeeId',
            prospects: { $sum: 1 },
            convertedProspects: { $sum: { $cond: [{ $eq: ['$status', 'CONVERTED'] }, 1, 0] } },
          },
        },
      ]),
      MarketingVisit.aggregate([
        { $match: { employeeId: { $in: employeeIds } } },
        { $group: { _id: '$employeeId', visits: { $sum: 1 } } },
      ]),
      MarketingDailyReport.aggregate([
        { $match: { employeeId: { $in: employeeIds } } },
        {
          $group: {
            _id: '$employeeId',
            reports: { $sum: 1 },
            plannedVisits: { $sum: '$plannedVisits' },
            completedVisits: { $sum: '$completedVisits' },
            newProspects: { $sum: '$newProspects' },
            ordersGenerated: { $sum: '$ordersGenerated' },
          },
        },
      ]),
    ]);

    const toMap = (rows) => rows.reduce((acc, row) => { acc[row._id] = row; return acc; }, {});
    const prospectMap = toMap(prospectStats);
    const visitMap = toMap(visitStats);
    const reportMap = toMap(reportStats);

    const employees = marketingEmployees.map((employee) => {
      const empId = employee.id || employee._id;
      const prospects = prospectMap[empId] || {};
      const visits = visitMap[empId] || {};
      const reports = reportMap[empId] || {};

      return {
        id: empId,
        fullName: employee.fullName,
        employeeCode: employee.employeeId,
        locationId: employee.locationId,
        monthlyTarget: employee.monthlyTarget || 0,
        achievedTarget: employee.achievedTarget || 0,
        prospects: prospects.prospects || 0,
        convertedProspects: prospects.convertedProspects || 0,
        visits: visits.visits || 0,
        reports: reports.reports || 0,
        plannedVisits: reports.plannedVisits || 0,
        completedVisits: reports.completedVisits || 0,
        newProspects: reports.newProspects || 0,
        ordersGenerated: reports.ordersGenerated || 0,
      };
    });

    const totals = employees.reduce(
      (acc, row) => ({
        prospects: acc.prospects + row.prospects,
        convertedProspects: acc.convertedProspects + row.convertedProspects,
        visits: acc.visits + row.visits,
        reports: acc.reports + row.reports,
        plannedVisits: acc.plannedVisits + row.plannedVisits,
        completedVisits: acc.completedVisits + row.completedVisits,
        newProspects: acc.newProspects + row.newProspects,
        ordersGenerated: acc.ordersGenerated + row.ordersGenerated,
        monthlyTarget: acc.monthlyTarget + row.monthlyTarget,
        achievedTarget: acc.achievedTarget + row.achievedTarget,
      }),
      {
        prospects: 0,
        convertedProspects: 0,
        visits: 0,
        reports: 0,
        plannedVisits: 0,
        completedVisits: 0,
        newProspects: 0,
        ordersGenerated: 0,
        monthlyTarget: 0,
        achievedTarget: 0,
      }
    );

    return res.status(200).json({ success: true, data: { employees, totals } });
  } catch (error) {
    next(error);
  }
};
