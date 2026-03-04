# Architecture Microservices - Node.js / RabbitMQ / Nginx

## Prérequis
- Node.js 18+
- Docker
- npm

## Démarrage rapide

```bash
# 1. Cloner le projet
git clone <repo> && cd projet-microservices

# 2. Démarrer tout en une commande
chmod +x scripts/start-all.sh
./scripts/start-all.sh
```

## Structure du projet

```
projet-microservices/
├── services/
│   ├── users/          # Service Utilisateurs (Port 3001)
│   ├── products/       # Service Produits (Port 3002)
│   ├── orders/         # Service Commandes (Port 3003)
│   └── notifications/  # Service Notifications (Port 3004)
├── nginx/
│   └── nginx.conf      # Configuration du reverse proxy
├── scripts/
│   ├── start-all.sh    # Démarrage complet
│   └── stop-all.sh     # Arrêt complet
├── postman/            # Collection Postman pour les tests
├── docs/               # Documentation et screenshots
└── INSTALLATION.md     # Guide d'installation détaillé
```

## Services et Endpoints

| Service | Port | Endpoints |
|---------|------|-----------|
| Utilisateurs | 3001 | POST /api/users/register, POST /api/users/login, GET /api/users/:id |
| Produits | 3002 | GET /api/products, GET /api/products/:id, POST /api/products, PUT /api/products/:id |
| Commandes | 3003 | POST /api/orders, GET /api/orders/:id, GET /api/orders/user/:userId, PUT /api/orders/:id/status |
| Notifications | 3004 | GET /api/notifications/:userId |

## Accès via Nginx (Port 80)

Toutes les requêtes peuvent passer par Nginx :

```
http://localhost/api/users/...
http://localhost/api/products/...
http://localhost/api/orders/...
http://localhost/api/notifications/...
```

## RabbitMQ

Interface de management : http://localhost:15672 (guest/guest)

### Scénario 1 - Création de commande
1. Orders publie `order.created` sur l'exchange `orders`
2. Notifications consomme → enregistre une notification
3. Products consomme → décrémente le stock

### Scénario 2 - Mise à jour de statut
1. Orders publie `order.status.updated`
2. Notifications consomme → enregistre une notification de statut

## Scénario de test complet

```bash
# 1. Créer un utilisateur
curl -X POST http://localhost/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"nom":"Alice Dupont","email":"alice@test.com","motDePasse":"password123"}'

# 2. Se connecter
curl -X POST http://localhost/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@test.com","motDePasse":"password123"}'

# 3. Consulter les produits
curl http://localhost/api/products

# 4. Créer une commande (remplacer USER_ID)
curl -X POST http://localhost/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "USER_ID",
    "products": [
      {"productId":"prod-001","nom":"Laptop Pro 15","prix":1299.99,"quantite":1}
    ]
  }'

# 5. Vérifier les notifications (remplacer USER_ID)
curl http://localhost/api/notifications/USER_ID

# 6. Mettre à jour le statut (remplacer ORDER_ID)
curl -X PUT http://localhost/api/orders/ORDER_ID/status \
  -H "Content-Type: application/json" \
  -d '{"statut":"confirmée"}'
```
