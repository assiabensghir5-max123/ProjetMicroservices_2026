// index.js - Point d'entrée du Service Commandes (Port 3003)
const express = require('express');
const orderRoutes = require('./routes/orderRoutes');
const { connect } = require('./rabbitmq/publisher');

const app = express();
const PORT = process.env.PORT || 3003;

app.use(express.json());

app.use((req, res, next) => {
  console.log(`[Orders Service] ${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

app.use('/api/orders', orderRoutes);

app.get('/health', (req, res) => {
  res.json({ service: 'orders', status: 'OK', port: PORT });
});

app.use((req, res) => res.status(404).json({ error: 'Route non trouvée' }));

app.listen(PORT, async () => {
  console.log(`✅ Service Commandes démarré sur le port ${PORT}`);
  // Connexion RabbitMQ pour les publications
  await connect();
});

module.exports = app;
