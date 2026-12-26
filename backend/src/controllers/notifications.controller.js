const { Request, Response, NextFunction } = require('express');
const { Notification } = require('../models');

exports.getNotifications = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    return res.status(200).json({ success: true, data: { notifications } });
  } catch (error) {
    next(error);
  }
};

exports.getUnreadCount = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    const count = await Notification.countDocuments({ userId, readStatus: false });
    return res.status(200).json({ success: true, data: { unreadCount: count } });
  } catch (error) {
    next(error);
  }
};

exports.markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updated = await Notification.findOneAndUpdate(
      { $or: [{ _id: id }, { id }] },
      { $set: { readStatus: true } },
      { new: true }
    );
    return res.status(200).json({ success: true, message: 'Notification marked', data: updated });
  } catch (error) {
    next(error);
  }
};
