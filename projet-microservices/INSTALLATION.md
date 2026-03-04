# INSTALLATION.md - Guide d'installation complet

## Prérequis système

- **Node.js** v18+ : https://nodejs.org
- **Docker** : https://docs.docker.com/get-docker
- **npm** : inclus avec Node.js

Vérifier les installations :
```bash
node --version   # >= 18.0.0
npm --version    # >= 8.0.0
docker --version # >= 20.0.0
```

---

## 1. Installation de RabbitMQ (via Docker)

```bash
# Télécharger et démarrer RabbitMQ avec le plugin management
docker run -d \
  --name rabbitmq \
  -p 5672:5672 \
  -p 15672:15672 \
  rabbitmq:3-management

# Vérifier que RabbitMQ est en cours d'exécution
docker ps | grep rabbitmq

# Attendre 10-15 secondes que RabbitMQ soit prêt
sleep 15

# Vérifier la connexion
curl http://localhost:15672
```

**Interface de management** : http://localhost:15672
- Login : `guest`
- Password : `guest`

---

## 2. Installation des microservices

### Installation globale de toutes les dépendances

```bash
# Depuis la racine du projet
for service in users products orders notifications; do
  echo "Installation de $service..."
  cd services/$service && npm install && cd ../..
done
```

### Ou installation service par service

```bash
# Service Utilisateurs
cd services/users && npm install

# Service Produits
cd services/products && npm install

# Service Commandes
cd services/orders && npm install

# Service Notifications
cd services/notifications && npm install
```

**Modules installés dans chaque service :**
- `express` - Framework HTTP
- `amqplib` - Client RabbitMQ
- `uuid` - Génération d'identifiants uniques
- `joi` - Validation des données
- `bcryptjs` - Hashage des mots de passe (service users)
- `jsonwebtoken` - Authentification JWT (service users)

---

## 3. Installation de Nginx (via Docker)

```bash
# Lancer Nginx avec la configuration personnalisée
docker run -d \
  --name nginx-gateway \
  --network host \
  -v $(pwd)/nginx/nginx.conf:/etc/nginx/nginx.conf:ro \
  nginx:alpine

# Vérifier que Nginx est démarré
docker ps | grep nginx-gateway
curl http://localhost
```

---

## 4. Démarrage de tous les services

### Option A : Script automatique (recommandé)

```bash
chmod +x scripts/start-all.sh
./scripts/start-all.sh
```

### Option B : Démarrage manuel (dans des terminaux séparés)

```bash
# Terminal 1 - Service Utilisateurs
cd services/users && node index.js

# Terminal 2 - Service Produits
cd services/products && node index.js

# Terminal 3 - Service Commandes
cd services/orders && node index.js

# Terminal 4 - Service Notifications
cd services/notifications && node index.js
```

---

## 5. Vérification de l'installation

```bash
# Health check de chaque service
curl http://localhost:3001/health   # Users
curl http://localhost:3002/health   # Products
curl http://localhost:3003/health   # Orders
curl http://localhost:3004/health   # Notifications

# Test via Nginx
curl http://localhost/api/products
```

---

## 6. Variables d'environnement (optionnel)

Créer un fichier `.env` dans chaque dossier de service :

```bash
# services/users/.env
PORT=3001
JWT_SECRET=votre_secret_jwt_ici
RABBITMQ_URL=amqp://localhost:5672

# services/orders/.env
PORT=3003
RABBITMQ_URL=amqp://localhost:5672
```

---

## Résolution de problèmes courants

| Problème | Solution |
|----------|----------|
| Port déjà utilisé | `lsof -i :3001` puis `kill <PID>` |
| RabbitMQ refus de connexion | Attendre 15s après `docker run` |
| `ECONNREFUSED` sur le port 5672 | Vérifier que RabbitMQ est démarré |
| `MODULE_NOT_FOUND` | Relancer `npm install` dans le bon répertoire |
