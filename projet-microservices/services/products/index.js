// index.js - Point d'entrée du Service Produits (Port 3002)
const express = require('express');
const productRoutes = require('./routes/productRoutes');
const { consume } = require('./rabbitmq/consumer');
const productModel = require('./models/productModel');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(express.json());

app.use((req, res, next) => {
  console.log(`[Products Service] ${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

app.use('/api/products', productRoutes);

app.get('/health', (req, res) => {
  res.json({ service: 'products', status: 'OK', port: PORT });
});

app.use((req, res) => res.status(404).json({ error: 'Route non trouvée' }));

/**
 * Consumer RabbitMQ - Scénario 1: Mise à jour du stock lors d'une commande
 */
const startConsumer = async () => {
  // Écoute order.created pour décrémenter les stocks
  await consume(
    'orders',              // exchange
    'products_stock_queue', // queue
    ['order.created'],     // routing keys
    async (message) => {
      console.log('[Products] Traitement mise à jour stock pour commande:', message.data.orderId);
      if (message.data.products) {
        productModel.decrementStock(message.data.products);
        console.log('[Products] Stocks mis à jour avec succès');
      }
    }
  );
};

app.listen(PORT, () => {
  console.log(`✅ Service Produits démarré sur le port ${PORT}`);
  // Démarrer le consumer RabbitMQ (sans bloquer si RabbitMQ est absent)
  startConsumer().catch(err => console.warn('Consumer RabbitMQ non démarré:', err.message));
});

module.exports = app;
