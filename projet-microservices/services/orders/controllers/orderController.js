// controllers/orderController.js - Logique métier du service commandes
const { v4: uuidv4 } = require('uuid');
const orderModel = require('../models/orderModel');
const { publish } = require('../rabbitmq/publisher');

/**
 * POST /api/orders
 * Créer une commande et publier un événement RabbitMQ
 */
const create = async (req, res) => {
  try {
    const { userId, products } = req.body;

    // Calculer le montant total
    const montantTotal = products.reduce((sum, p) => sum + (p.prix * p.quantite), 0);

    const newOrder = {
      id: uuidv4(),
      userId,
      products,
      montantTotal: parseFloat(montantTotal.toFixed(2)),
      statut: 'en attente',
      dateCreation: new Date().toISOString(),
      dateMiseAJour: new Date().toISOString()
    };

    const created = orderModel.create(newOrder);

    // ===== SCÉNARIO 1: Publication de l'événement order.created =====
    await publish('orders', 'order.created', {
      orderId: created.id,
      userId: created.userId,
      products: created.products,
      totalAmount: created.montantTotal
    });

    res.status(201).json({ message: 'Commande créée', order: created });
  } catch (error) {
    console.error('Erreur create order:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
};

/**
 * GET /api/orders/:id
 * Détails d'une commande
 */
const getById = (req, res) => {
  try {
    const order = orderModel.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Commande non trouvée' });
    res.json(order);
  } catch (error) {
    console.error('Erreur getById:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
};

/**
 * GET /api/orders/user/:userId
 * Toutes les commandes d'un utilisateur
 */
const getByUserId = (req, res) => {
  try {
    const orders = orderModel.findByUserId(req.params.userId);
    res.json({ count: orders.length, orders });
  } catch (error) {
    console.error('Erreur getByUserId:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
};

/**
 * PUT /api/orders/:id/status
 * Mettre à jour le statut d'une commande et publier un événement
 */
const updateStatus = async (req, res) => {
  try {
    const { statut } = req.body;
    if (!statut) return res.status(400).json({ error: 'Le statut est requis', statuts: orderModel.STATUTS });

    const updated = orderModel.updateStatus(req.params.id, statut);
    if (!updated) {
      return res.status(404).json({
        error: 'Commande non trouvée ou statut invalide',
        statuts_valides: orderModel.STATUTS
      });
    }

    // ===== SCÉNARIO 2: Publication de l'événement order.status.updated =====
    await publish('orders', 'order.status.updated', {
      orderId: updated.id,
      userId: updated.userId,
      ancienStatut: req.body.ancienStatut || 'inconnu',
      nouveauStatut: updated.statut
    });

    res.json({ message: 'Statut mis à jour', order: updated });
  } catch (error) {
    console.error('Erreur updateStatus:', error);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
};

module.exports = { create, getById, getByUserId, updateStatus };
