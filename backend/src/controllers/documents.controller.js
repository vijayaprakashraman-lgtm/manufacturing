const { Request, Response, NextFunction } = require('express');
const fs = require('fs');
const path = require('path');
const { Document, DocumentVersion, Company } = require('../models');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads', 'documents');
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const withId = (record) => ({ ...record, id: record.id || record._id });

const absolutePathForKey = (fileKey) => path.join(__dirname, '..', '..', ...String(fileKey).split('/'));

exports.getDocuments = async (req, res, next) => {
  try {
    const documents = await Document.find()
      .populate('locationId', 'name')
      .populate('createdById', 'fullName')
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({
      success: true,
      data: {
        documents: documents.map((document) => ({
          ...withId(document),
          location: document.locationId || null,
          createdBy: document.createdById || null,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.uploadDocument = async (req, res, next) => {
  try {
    const { title, category, locationId, classification, fileName, mimeType, fileData } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Document title is required' } });
    }
    if (!fileData) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'File content is required' } });
    }

    const base64 = String(fileData).replace(/^data:[^;]+;base64,/, '');
    const buffer = Buffer.from(base64, 'base64');
    if (buffer.length === 0) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'File is empty' } });
    }
    if (buffer.length > MAX_FILE_SIZE) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'File must be 10 MB or smaller' } });
    }

    const count = await Document.countDocuments();
    const documentNumber = `DOC-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const companyId = req.user?.companyId || (await Company.findOne())?.id || null;

    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    const safeName = `${documentNumber}-${String(fileName || 'document').replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const absolutePath = path.join(UPLOAD_DIR, safeName);
    fs.writeFileSync(absolutePath, buffer);

    const fileKey = `uploads/documents/${safeName}`;

    const document = await Document.create({
      documentNumber,
      title,
      category: category || 'GENERAL',
      locationId: locationId || null,
      classification: classification || 'COMPANY_WIDE',
      fileKey,
      fileSize: buffer.length,
      mimeType: mimeType || 'application/octet-stream',
      status: 'ACTIVE',
      createdById: req.user?.userId,
      companyId,
    });

    await DocumentVersion.create({
      documentId: document.id,
      versionNumber: 1,
      fileKey,
      fileSize: buffer.length,
    });

    return res.status(201).json({ success: true, message: 'Document uploaded securely', data: document });
  } catch (error) {
    next(error);
  }
};

exports.downloadDocument = async (req, res, next) => {
  try {
    const { id } = req.params;
    const document = await Document.findOne({ $or: [{ _id: id }, { id }] });
    if (!document) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Document not found' } });
    }

    const absolutePath = absolutePathForKey(document.fileKey);
    if (!fs.existsSync(absolutePath)) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'No file is stored for this document' } });
    }

    const extension = path.extname(absolutePath);
    const downloadName = `${document.documentNumber}-${String(document.title).replace(/[^a-zA-Z0-9._-]/g, '_')}${extension}`;

    res.setHeader('Content-Type', document.mimeType || 'application/octet-stream');
    return res.download(absolutePath, downloadName);
  } catch (error) {
    next(error);
  }
};
