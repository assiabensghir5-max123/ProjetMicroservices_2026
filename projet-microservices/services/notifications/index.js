// index.js - Point d'entrée du Service Notifications (Port 3004)
const express = require('express');
const notificationRoutes = require('./routes/notificationRoutes');
const { consume } = require('./rabbitmq/consumer');
const notificationModel = require('./models/notificationModel');

const app = express();
const PORT = process.env.PORT || 3004;

app.use(express.json());

app.use((req, res, next) => {
  console.log(`[Notifications Service] ${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

app.use('/api/notifications', notificationRoutes);

app.get('/health', (req, res) => {
  res.json({ service: 'notifications', status: 'OK', port: PORT });
});

app.use((req, res) => res.status(404).json({ error: 'Route non trouvée' }));

/**
 * Démarre les consumers RabbitMQ pour les deux scénarios
 */
const startConsumers = async () => {
  // ===== SCÉNARIO 1: Nouvelle commande créée =====
  await consume(
    'orders',
    'notifications_order_created_queue',
    ['order.created'],
    async (message) => {
      const { orderId, userId, totalAmount } = message.data;
      
      // Enregistrer la notification en base
      const notification = notificationModel.create({
        userId,
        type: 'order.created',
        titre: 'Commande reçue',
        message: `Votre commande #${orderId} d'un montant de ${totalAmount}€ a bien été reçue et est en cours de traitement.`,
        orderId
      });

      // Simulation d'envoi d'email (console.log)
      console.log(`\n📧 [NOTIFICATION EMAIL] Envoi à l'utilisateur ${userId}:`);
      console.log(`   Objet: Votre commande #${orderId} a été reçue`);
      console.log(`   Corps: Votre commande d'un montant de ${totalAmount}€ est en cours de traitement.`);
      console.log(`   Notification enregistrée: ${notification.id}\n`);
    }
  );

  // ===== SCÉNARIO 2: Mise à jour du statut de la commande =====
  await consume(
    'orders',
    'notifications_order_status_queue',
    ['order.status.updated'],
    async (message) => {
      const { orderId, userId, nouveauStatut } = message.data;

      const statusMessages = {
        'confirmée': 'Votre commande a été confirmée et sera bientôt préparée.',
        'expédiée': 'Votre commande a été expédiée et est en route vers vous.',
        'livrée': 'Votre commande a été livrée. Merci pour votre confiance !'
      };

      const notification = notificationModel.create({
        userId,
        type: 'order.status.updated',
        titre: `Commande ${nouveauStatut}`,
        message: statusMessages[nouveauStatut] || `Le statut de votre commande #${orderId} est passé à: ${nouveauStatut}`,
        orderId
      });

      console.log(`\n📧 [NOTIFICATION EMAIL] Mise à jour statut pour l'utilisateur ${userId}:`);
      console.log(`   Commande #${orderId} -> Statut: ${nouveauStatut}`);
      console.log(`   Message: ${notification.message}`);
      console.log(`   Notification enregistrée: ${notification.id}\n`);
    }
  );
};

app.listen(PORT, () => {
  console.log(`✅ Service Notifications démarré sur le port ${PORT}`);
  startConsumers().catch(err => console.warn('Consumers RabbitMQ non démarrés:', err.message));
});

module.exports = app;
