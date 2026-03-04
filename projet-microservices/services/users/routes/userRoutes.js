// routes/userRoutes.js - Routes du service utilisateurs
const express = require('express');
const router = express.Router();
const Joi = require('joi');
const userController = require('../controllers/userController');

// Middleware de validation des données d'inscription
const validateRegister = (req, res, next) => {
  const schema = Joi.object({
    nom: Joi.string().min(2).max(100).required().messages({
      'string.min': 'Le nom doit contenir au moins 2 caractères',
      'any.required': 'Le nom est obligatoire'
    }),
    email: Joi.string().email().required().messages({
      'string.email': 'Format d\'email invalide',
      'any.required': 'L\'email est obligatoire'
    }),
    motDePasse: Joi.string().min(6).required().messages({
      'string.min': 'Le mot de passe doit contenir au moins 6 caractères',
      'any.required': 'Le mot de passe est obligatoire'
    })
  });

  const { error } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  next();
};

// Middleware de validation des données de connexion
const validateLogin = (req, res, next) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
    motDePasse: Joi.string().required()
  });
  const { error } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  next();
};

// Définition des routes
router.post('/register', validateRegister, userController.register);
router.post('/login', validateLogin, userController.login);
router.get('/:id', userController.getById);

module.exports = router;
