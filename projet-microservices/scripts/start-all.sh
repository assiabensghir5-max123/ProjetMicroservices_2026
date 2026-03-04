#!/bin/bash
# start-all.sh - Script de démarrage complet de l'architecture microservices

set -e

echo "======================================================"
echo "   Démarrage de l'Architecture Microservices"
echo "======================================================"

# Couleurs pour les logs
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Répertoire du projet
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# ===== ÉTAPE 1: Démarrer RabbitMQ =====
echo -e "\n${YELLOW}[1/5] Démarrage de RabbitMQ...${NC}"
if docker ps --format '{{.Names}}' | grep -q "^rabbitmq$"; then
    echo -e "${GREEN}✅ RabbitMQ déjà en cours d'exécution${NC}"
else
    docker run -d \
        --name rabbitmq \
        -p 5672:5672 \
        -p 15672:15672 \
        rabbitmq:3-management \
        > /dev/null 2>&1 || true
    
    echo "⏳ Attente du démarrage de RabbitMQ (15 secondes)..."
    sleep 15
    echo -e "${GREEN}✅ RabbitMQ démarré${NC}"
    echo "   Interface management: http://localhost:15672 (guest/guest)"
fi

# ===== ÉTAPE 2: Démarrer Nginx =====
echo -e "\n${YELLOW}[2/5] Démarrage de Nginx...${NC}"
if docker ps --format '{{.Names}}' | grep -q "^nginx-gateway$"; then
    docker rm -f nginx-gateway > /dev/null 2>&1
fi

docker run -d \
    --name nginx-gateway \
    --network host \
    -v "$PROJECT_DIR/nginx/nginx.conf:/etc/nginx/nginx.conf:ro" \
    nginx:alpine \
    > /dev/null 2>&1 || echo -e "${YELLOW}⚠️  Nginx non démarré (Docker requis)${NC}"

echo -e "${GREEN}✅ Nginx démarré sur le port 80${NC}"

# ===== ÉTAPE 3: Installer les dépendances =====
echo -e "\n${YELLOW}[3/5] Installation des dépendances npm...${NC}"
for service in users products orders notifications; do
    SERVICE_DIR="$PROJECT_DIR/services/$service"
    if [ -f "$SERVICE_DIR/package.json" ]; then
        echo "  📦 Installation pour le service $service..."
        cd "$SERVICE_DIR" && npm install --silent
    fi
done
echo -e "${GREEN}✅ Dépendances installées${NC}"

# ===== ÉTAPE 4: Démarrer les microservices =====
echo -e "\n${YELLOW}[4/5] Démarrage des microservices...${NC}"

# Dossier pour les logs
mkdir -p "$PROJECT_DIR/logs"

# Service Utilisateurs (Port 3001)
cd "$PROJECT_DIR/services/users"
node index.js > "$PROJECT_DIR/logs/users.log" 2>&1 &
USERS_PID=$!
echo -e "${GREEN}✅ Service Utilisateurs démarré (PID: $USERS_PID, Port: 3001)${NC}"

# Service Produits (Port 3002)
cd "$PROJECT_DIR/services/products"
node index.js > "$PROJECT_DIR/logs/products.log" 2>&1 &
PRODUCTS_PID=$!
echo -e "${GREEN}✅ Service Produits démarré (PID: $PRODUCTS_PID, Port: 3002)${NC}"

# Service Commandes (Port 3003)
cd "$PROJECT_DIR/services/orders"
node index.js > "$PROJECT_DIR/logs/orders.log" 2>&1 &
ORDERS_PID=$!
echo -e "${GREEN}✅ Service Commandes démarré (PID: $ORDERS_PID, Port: 3003)${NC}"

# Service Notifications (Port 3004)
cd "$PROJECT_DIR/services/notifications"
node index.js > "$PROJECT_DIR/logs/notifications.log" 2>&1 &
NOTIF_PID=$!
echo -e "${GREEN}✅ Service Notifications démarré (PID: $NOTIF_PID, Port: 3004)${NC}"

# Sauvegarder les PIDs
echo "$USERS_PID $PRODUCTS_PID $ORDERS_PID $NOTIF_PID" > "$PROJECT_DIR/.pids"

# ===== ÉTAPE 5: Vérification =====
echo -e "\n${YELLOW}[5/5] Vérification des services...${NC}"
sleep 3

check_service() {
    local name=$1
    local port=$2
    if curl -s "http://localhost:$port/health" > /dev/null 2>&1; then
        echo -e "${GREEN}  ✅ $name (port $port) - OK${NC}"
    else
        echo -e "${RED}  ❌ $name (port $port) - Non disponible${NC}"
    fi
}

check_service "Service Utilisateurs" 3001
check_service "Service Produits" 3002
check_service "Service Commandes" 3003
check_service "Service Notifications" 3004

echo -e "\n======================================================"
echo -e "${GREEN}Architecture microservices démarrée !${NC}"
echo "======================================================"
echo ""
echo "  🌐 Gateway Nginx:       http://localhost:80"
echo "  👥 Users Service:       http://localhost:3001"
echo "  📦 Products Service:    http://localhost:3002"
echo "  🛒 Orders Service:      http://localhost:3003"
echo "  🔔 Notifications:       http://localhost:3004"
echo "  🐰 RabbitMQ Management: http://localhost:15672"
echo ""
echo "  📋 Logs: $PROJECT_DIR/logs/"
echo ""
echo "  Pour arrêter: ./scripts/stop-all.sh"
echo ""
