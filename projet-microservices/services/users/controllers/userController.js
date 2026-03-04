// controllers/userController.js - Logique métier du service utilisateurs
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const userModel = require('../models/userModel');

const JWT_SECRET = process.env.JWT_SECRET || 'microservices_secret_key_2026';

/**
 * POST /api/users/register
 * Inscription d'un nouvel utilisateur
 */
const register = async (req, res) => {
  try {
    const { nom, email, motDePasse } = req.body;

    // Vérifier si l'email existe déjà
    const existingUser = userModel.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({ error: 'Cet email est déjà utilisé' });
    }

    // Hacher le mot de passe
    const hashedPassword = await bcrypt.hash(motDePasse, 10);

    // Créer l'utilisateur
    const newUser = {
      id: uuidv4(),
      nom,
      email,
      motDePasse: hashedPassword,
      dateCreation: new Date().toISOString()
    };

    const created = userModel.create(newUser);

    // Retourner sans le mot de passe
    const { motDePasse: _, ...userSafe } = created;
    res.status(201).json({ message: 'Utilisateur créé avec succès', user: userSafe });
  } catch (error) {
    console.error('Erreur register:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
};

/**
 * POST /api/users/login
 * Connexion d'un utilisateur
 */
const login = async (req, res) => {
  try {
    const { email, motDePasse } = req.body;

    // Vérifier si l'utilisateur existe
    const user = userModel.findByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    // Vérifier le mot de passe
    const isValid = await bcrypt.compare(motDePasse, user.motDePasse);
    if (!isValid) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    // Générer le token JWT
    const token = jwt.sign(
      { id: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    const { motDePasse: _, ...userSafe } = user;
    res.json({ message: 'Connexion réussie', token, user: userSafe });
  } catch (error) {
    console.error('Erreur login:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
};

/**
 * GET /api/users/:id
 * Récupérer le profil d'un utilisateur
 */
const getById = (req, res) => {
  try {
    const user = userModel.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }
    const { motDePasse: _, ...userSafe } = user;
    res.json(userSafe);
  } catch (error) {
    console.error('Erreur getById:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
};

module.exports = { register, login, getById };
