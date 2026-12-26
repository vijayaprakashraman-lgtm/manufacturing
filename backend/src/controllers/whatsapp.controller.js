const { Request, Response, NextFunction } = require('express');
const { WhatsAppContact, WhatsAppMessageTemplate, WhatsAppOutboundMessage, Company } = require('../models');

const withId = (record) => ({ ...record, id: record.id || record._id });

exports.getWhatsAppContacts = async (req, res, next) => {
  try {
    const contacts = await WhatsAppContact.find().sort({ createdAt: -1 }).lean();
    return res.status(200).json({ success: true, data: { contacts: contacts.map(withId) } });
  } catch (error) {
    next(error);
  }
};

exports.createWhatsAppContact = async (req, res, next) => {
  try {
    const { entityName, mobileNumber, countryCode, consentStatus } = req.body;
    if (!entityName || !mobileNumber) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Entity name and mobile number are required' } });
    }

    const companyId = req.user?.companyId || (await Company.findOne())?.id || null;

    const contact = await WhatsAppContact.create({
      entityName,
      mobileNumber,
      countryCode: countryCode || '+91',
      consentStatus: consentStatus || 'OPTED_IN',
      companyId,
    });

    return res.status(201).json({ success: true, message: 'WhatsApp contact registered successfully', data: contact });
  } catch (error) {
    next(error);
  }
};

exports.getWhatsAppTemplates = async (req, res, next) => {
  try {
    const templates = await WhatsAppMessageTemplate.find().sort({ createdAt: -1 }).lean();
    return res.status(200).json({ success: true, data: { templates: templates.map(withId) } });
  } catch (error) {
    next(error);
  }
};

exports.sendWhatsAppMessage = async (req, res, next) => {
  try {
    const { recipientNumber, templateName, messageBody } = req.body;
    if (!recipientNumber || !messageBody) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Recipient number and message body are required' } });
    }

    const companyId = req.user?.companyId || (await Company.findOne())?.id || null;

    // Optional real provider (WhatsApp Cloud API). Without credentials the
    // message is stored as PENDING instead of pretending it was sent.
    const apiUrl = process.env.WHATSAPP_API_URL;
    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

    let status = 'PENDING';
    let providerRef = null;
    let providerError = null;

    if (apiUrl && accessToken && phoneNumberId) {
      try {
        const response = await fetch(`${apiUrl}/${phoneNumberId}/messages`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: recipientNumber,
            type: 'text',
            text: { body: messageBody },
          }),
        });

        const payload = await response.json().catch(() => null);
        if (response.ok) {
          status = 'SENT';
          providerRef = payload?.messages?.[0]?.id || `WABA-REF-${Date.now()}`;
        } else {
          status = 'FAILED';
          providerError = payload?.error?.message || `Provider responded with HTTP ${response.status}`;
        }
      } catch (providerErr) {
        status = 'FAILED';
        providerError = providerErr.message;
      }
    }

    const message = await WhatsAppOutboundMessage.create({
      recipientNumber,
      templateName: templateName || 'general_notification',
      messageBody,
      status,
      providerRef: providerRef || `LOCAL-REF-${Date.now()}`,
      companyId,
    });

    const apiMessage =
      status === 'SENT'
        ? 'WhatsApp message sent successfully.'
        : status === 'PENDING'
        ? 'Message saved as PENDING - WhatsApp provider credentials are not configured.'
        : `Message saved but the provider failed: ${providerError}`;

    return res.status(201).json({ success: true, message: apiMessage, data: message });
  } catch (error) {
    next(error);
  }
};

exports.getWhatsAppMessages = async (req, res, next) => {
  try {
    const messages = await WhatsAppOutboundMessage.find().sort({ createdAt: -1 }).lean();
    return res.status(200).json({ success: true, data: { messages: messages.map(withId) } });
  } catch (error) {
    next(error);
  }
};
