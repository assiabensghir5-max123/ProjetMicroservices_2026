// rabbitmq/publisher.js - Fonction générique de publication de messages RabbitMQ
const amqp = require('amqplib');

const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://localhost:5672';

let connection = null;
let channel = null;

/**
 * Établit la connexion à RabbitMQ avec retry automatique
 */
const connect = async (retries = 5, delay = 3000) => {
  for (let i = 0; i < retries; i++) {
    try {
      connection = await amqp.connect(RABBITMQ_URL);
      channel = await connection.createChannel();
      console.log('✅ Publisher RabbitMQ connecté');

      // Gestion de la déconnexion
      connection.on('error', (err) => {
        console.error('Erreur connexion RabbitMQ publisher:', err.message);
        connection = null;
        channel = null;
      });

      return channel;
    } catch (error) {
      console.error(`Tentative ${i + 1}/${retries} - Connexion RabbitMQ échouée:`, error.message);
      if (i < retries - 1) {
        console.log(`Nouvelle tentative dans ${delay / 1000}s...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  console.warn('⚠️  RabbitMQ non disponible - les messages ne seront pas publiés');
  return null;
};

/**
 * Publie un message sur un exchange RabbitMQ
 * @param {string} exchange - Nom de l'exchange
 * @param {string} routingKey - Clé de routage (ex: 'order.created')
 * @param {object} message - Objet message à publier
 */
const publish = async (exchange, routingKey, message) => {
  try {
    // Reconnexion si nécessaire
    if (!channel) {
      await connect();
      if (!channel) {
        console.warn('⚠️  Message non publié (RabbitMQ indisponible):', routingKey);
        return false;
      }
    }

    // Déclarer l'exchange de type 'topic' (permet le routage par pattern)
    await channel.assertExchange(exchange, 'topic', { durable: true });

    // Construire le message avec timestamp
    const fullMessage = {
      event: routingKey,
      timestamp: new Date().toISOString(),
      data: message
    };

    // Publier le message
    const buffer = Buffer.from(JSON.stringify(fullMessage));
    channel.publish(exchange, routingKey, buffer, { persistent: true });

    console.log(`📤 Message publié [${exchange}/${routingKey}]:`, JSON.stringify(fullMessage, null, 2));
    return true;
  } catch (error) {
    console.error('Erreur publication RabbitMQ:', error.message);
    channel = null;
    return false;
  }
};

/**
 * Ferme la connexion proprement
 */
const close = async () => {
  try {
    if (channel) await channel.close();
    if (connection) await connection.close();
    console.log('Connexion RabbitMQ publisher fermée');
  } catch (error) {
    console.error('Erreur fermeture:', error.message);
  }
};

module.exports = { connect, publish, close };
