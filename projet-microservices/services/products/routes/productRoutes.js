// routes/productRoutes.js - Routes du service produits
const express = require('express');
const router = express.Router();
const Joi = require('joi');
const productController = require('../controllers/productController');

// Validation des données d'un produit
const validateProduct = (req, res, next) => {
  const schema = Joi.object({
    nom: Joi.string().min(2).max(200).required(),
    description: Joi.string().max(1000).required(),
    prix: Joi.number().positive().required(),
    quantiteStock: Joi.number().integer().min(0).required(),
    categorie: Joi.string().required()
  });
  const { error } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  next();
};

router.get('/', productController.getAll);
router.get('/:id', productController.getById);
router.post('/', validateProduct, productController.create);
router.put('/:id', productController.update);

module.exports = router;
