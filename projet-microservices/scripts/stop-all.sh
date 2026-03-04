#!/bin/bash
# stop-all.sh - Arrêter tous les microservices

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "Arrêt des microservices..."

if [ -f "$PROJECT_DIR/../.pids" ]; then
    for pid in $(cat "$PROJECT_DIR/../.pids"); do
        kill $pid 2>/dev/null && echo "  Processus $pid arrêté" || true
    done
    rm "$PROJECT_DIR/../.pids"
fi

# Arrêt des containers Docker
docker stop nginx-gateway rabbitmq 2>/dev/null || true
docker rm nginx-gateway rabbitmq 2>/dev/null || true

echo "✅ Tous les services arrêtés"
