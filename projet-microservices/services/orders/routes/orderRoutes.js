// routes/orderRoutes.js - Routes du service commandes
const express = require('express');
const router = express.Router();
const Joi = require('joi');
const orderController = require('../controllers/orderController');

// Validation d'une commande
const validateOrder = (req, res, next) => {
  const schema = Joi.object({
    userId: Joi.string().required(),
    products: Joi.array().items(
      Joi.object({
        productId: Joi.string().required(),
        nom: Joi.string().required(),
        prix: Joi.number().positive().required(),
        quantite: Joi.number().integer().positive().required()
      })
    ).min(1).required()
  });
  const { error } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  next();
};

// IMPORTANT: Route spécifique AVANT route avec paramètre :id
router.get('/user/:userId', orderController.getByUserId);
router.post('/', validateOrder, orderController.create);
router.get('/:id', orderController.getById);
router.put('/:id/status', orderController.updateStatus);

module.exports = router;
