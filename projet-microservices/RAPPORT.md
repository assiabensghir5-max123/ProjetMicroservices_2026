# RAPPORT.md - Difficultés rencontrées et solutions

## 1. Connexion RabbitMQ au démarrage

**Problème :** Les microservices démarraient avant que RabbitMQ soit prêt, causant des erreurs de connexion et l'arrêt du processus.

**Solution :** Implémentation d'un mécanisme de retry avec 5 tentatives espacées de 3 secondes. Si RabbitMQ reste indisponible, le service continue de fonctionner sans les fonctionnalités de messaging (dégradation gracieuse). Les consumers RabbitMQ sont également lancés après que le serveur Express soit démarré.

```javascript
const connect = async (retries = 5, delay = 3000) => {
  for (let i = 0; i < retries; i++) {
    try {
      connection = await amqp.connect(RABBITMQ_URL);
      // ...
    } catch (error) {
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
};
```

---

## 2. Ordre des routes Express (/orders/user/:userId vs /orders/:id)

**Problème :** La route `GET /api/orders/user/:userId` était interceptée par `GET /api/orders/:id` car Express matche la première route correspondante. La requête `/api/orders/user/123` était interprétée comme `:id = "user"`.

**Solution :** Placer la route spécifique `/user/:userId` AVANT la route générique `/:id` dans le fichier de routes.

```javascript
// ✅ CORRECT - spécifique avant générique
router.get('/user/:userId', orderController.getByUserId);
router.get('/:id', orderController.getById);

// ❌ FAUX - /:id intercepte tout
router.get('/:id', orderController.getById);
router.get('/user/:userId', orderController.getByUserId);
```

---

## 3. Partage des fichiers publisher.js et consumer.js

**Problème :** Les fichiers `rabbitmq/publisher.js` et `consumer.js` étaient dupliqués dans chaque service, rendant la maintenance difficile.

**Solution :** Les fichiers sont identiques dans chaque service mais bien séparés pour respecter l'isolation des microservices. Dans un vrai projet en production, on utiliserait un **package npm privé** ou un **monorepo** (Nx, Turborepo) pour partager ces utilitaires.

---

## 4. Gestion du stock négatif

**Problème :** Si une commande est passée avec une quantité supérieure au stock disponible, le stock pouvait devenir négatif.

**Solution :** Utilisation de `Math.max(0, stock - quantite)` pour empêcher les valeurs négatives. Dans un vrai système, il faudrait vérifier la disponibilité avant de valider la commande (avec une transaction atomique).

---

## 5. Configuration Nginx avec --network host

**Problème :** Nginx dans Docker ne pouvait pas joindre `localhost:3001` car ce `localhost` référençait le conteneur Docker, pas la machine hôte.

**Solution :** Utilisation du flag `--network host` pour que le conteneur Nginx partage le réseau de l'hôte, lui permettant d'accéder aux services Node.js sur `localhost`. Alternative : utiliser `host.docker.internal` (Mac/Windows) ou `172.17.0.1` (Linux).

---

## 6. Validation Joi et gestion des messages d'erreur

**Problème :** Les messages d'erreur de Joi étaient en anglais par défaut (`"nom" is required`).

**Solution :** Utilisation de la méthode `.messages()` de Joi pour personnaliser les messages en français, améliorant l'expérience développeur lors des tests.

---

## Ce que nous ferions différemment en production

- **Base de données** : Remplacer le stockage JSON par MongoDB ou PostgreSQL
- **Authentification** : Middleware JWT centralisé dans le gateway Nginx
- **Monitoring** : Prometheus + Grafana pour les métriques
- **Conteneurisation complète** : Docker Compose pour orchestrer tous les services
- **Service Discovery** : Consul ou Kubernetes pour la découverte de services dynamique
- **Circuit Breaker** : Pattern pour gérer les pannes de services dépendants
