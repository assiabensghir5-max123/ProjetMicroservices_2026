// controllers/notificationController.js - Logique métier du service notifications
const notificationModel = require('../models/notificationModel');

/**
 * GET /api/notifications/:userId
 * Historique des notifications d'un utilisateur
 */
const getByUserId = (req, res) => {
  try {
    const notifications = notificationModel.findByUserId(req.params.userId);
    res.json({ count: notifications.length, notifications });
  } catch (error) {
    console.error('Erreur getByUserId:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
};

module.exports = { getByUserId };
