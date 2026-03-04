// routes/notificationRoutes.js - Routes du service notifications
const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');

router.get('/:userId', notificationController.getByUserId);

module.exports = router;
