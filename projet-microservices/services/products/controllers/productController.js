// controllers/productController.js - Logique métier du service produits
const { v4: uuidv4 } = require('uuid');
const productModel = require('../models/productModel');

/**
 * GET /api/products
 * Liste tous les produits
 */
const getAll = (req, res) => {
  try {
    const products = productModel.findAll();
    res.json({ count: products.length, products });
  } catch (error) {
    console.error('Erreur getAll:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
};

/**
 * GET /api/products/:id
 * Détails d'un produit
 */
const getById = (req, res) => {
  try {
    const product = productModel.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Produit non trouvé' });
    res.json(product);
  } catch (error) {
    console.error('Erreur getById:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
};

/**
 * POST /api/products
 * Ajouter un produit (admin)
 */
const create = (req, res) => {
  try {
    const { nom, description, prix, quantiteStock, categorie } = req.body;
    const newProduct = {
      id: uuidv4(),
      nom,
      description,
      prix: parseFloat(prix),
      quantiteStock: parseInt(quantiteStock),
      categorie,
      dateCreation: new Date().toISOString()
    };
    const created = productModel.create(newProduct);
    res.status(201).json({ message: 'Produit créé', product: created });
  } catch (error) {
    console.error('Erreur create:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
};

/**
 * PUT /api/products/:id
 * Modifier un produit
 */
const update = (req, res) => {
  try {
    const updated = productModel.update(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Produit non trouvé' });
    res.json({ message: 'Produit mis à jour', product: updated });
  } catch (error) {
    console.error('Erreur update:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
};

module.exports = { getAll, getById, create, update };
