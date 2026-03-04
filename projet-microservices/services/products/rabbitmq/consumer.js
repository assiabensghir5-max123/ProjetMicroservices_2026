// rabbitmq/consumer.js - Fonction générique de consommation de messages RabbitMQ
const amqp = require('amqplib');

const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://localhost:5672';

/**
 * Démarre un consumer RabbitMQ pour écouter des messages
 * @param {string} exchange - Nom de l'exchange
 * @param {string} queue - Nom de la queue
 * @param {string[]} bindingKeys - Clés de routage à écouter (ex: ['order.created', 'order.*'])
 * @param {function} handler - Fonction callback appelée à chaque message reçu
 */
const consume = async (exchange, queue, bindingKeys, handler, retries = 5, delay = 3000) => {
  for (let i = 0; i < retries; i++) {
    try {
      const connection = await amqp.connect(RABBITMQ_URL);
      const channel = await connection.createChannel();

      console.log(`✅ Consumer RabbitMQ connecté [${queue}]`);

      // Déclarer l'exchange
      await channel.assertExchange(exchange, 'topic', { durable: true });

      // Déclarer la queue (durable = survit aux redémarrages)
      await channel.assertQueue(queue, { durable: true });

      // Lier la queue à l'exchange pour chaque clé de routage
      for (const key of bindingKeys) {
        await channel.bindQueue(queue, exchange, key);
        console.log(`  📎 Queue [${queue}] liée à l'exchange [${exchange}] avec la clé: ${key}`);
      }

      // Traiter un seul message à la fois (prefetch = 1)
      channel.prefetch(1);

      // Écouter les messages
      channel.consume(queue, async (msg) => {
        if (msg === null) return; // Consumer annulé

        try {
          const content = JSON.parse(msg.content.toString());
          console.log(`📥 Message reçu [${queue}]:`, JSON.stringify(content, null, 2));

          // Appeler le handler fourni par le service
          await handler(content);

          // Acquitter le message (le retirer de la queue)
          channel.ack(msg);
        } catch (error) {
          console.error(`Erreur traitement message [${queue}]:`, error.message);
          // Remettre le message dans la queue en cas d'erreur
          channel.nack(msg, false, true);
        }
      });

      // Gestion de la déconnexion
      connection.on('error', (err) => {
        console.error(`Connexion RabbitMQ perdue [${queue}]:`, err.message);
        // Reconnexion automatique après 5 secondes
        setTimeout(() => consume(exchange, queue, bindingKeys, handler), 5000);
      });

      return channel;
    } catch (error) {
      console.error(`Tentative ${i + 1}/${retries} - Consumer [${queue}] échoué:`, error.message);
      if (i < retries - 1) {
        console.log(`Nouvelle tentative dans ${delay / 1000}s...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  console.warn(`⚠️  Consumer [${queue}] non démarré - RabbitMQ indisponible`);
};

module.exports = { consume };
