#!/bin/bash
set -e

# --- Configuration ---
AZ_RESOURCE_GROUP="rg-agent-tickets"
AZ_REGION="norwayeast"
SERVER_NAME="kegan-postgres-server"
DB_NAME="agent_tickets_db"
SERVICE_NAME="agent-tickets-service"
ACR_NAME="keganrepo"
IMAGE_TAG=$(date +%Y%m%d%H%M%S)
IMAGE_NAME="${ACR_NAME}.azurecr.io/${SERVICE_NAME}:${IMAGE_TAG}"
DB_USER="keganuser"
DB_PASS="gn4Yq.hze477h69tMxJU"

echo "--- Deploying Agent Tickets to Azure Container Apps ---"

# 1. Ensure Database Exists
echo "Checking/Creating Database: ${DB_NAME}..."
az postgres flexible-server db create --resource-group $AZ_RESOURCE_GROUP --server-name $SERVER_NAME --database-name $DB_NAME || echo "Database may already exist."

# 2. Update Schema for Production Build (Postgres)
# Schema is already postgresql, skipping modification.

# 3. Build & Push Docker Image
echo "Building Docker Image: ${IMAGE_NAME}..."
# We need to ensure the build context includes the modified schema
az acr build --registry $ACR_NAME --image $IMAGE_NAME .

# 4. Revert Schema
# mv prisma/schema.prisma.bak prisma/schema.prisma

DB_URL="postgresql://${DB_USER}:${DB_PASS}@${SERVER_NAME}.postgres.database.azure.com:5432/${DB_NAME}?sslmode=require"

# 5. Deploy to Azure Container Apps
echo "Deploying to Azure Container Apps..."
az containerapp up \
  --name $SERVICE_NAME \
  --resource-group $AZ_RESOURCE_GROUP \
  --image $IMAGE_NAME \
  --location $AZ_REGION \
  --env-vars "DATABASE_URL=${DB_URL}" "NODE_ENV=production" "OPENAI_API_KEY=${OPENAI_API_KEY}
  --ingress external \
  --target-port 3000

echo "--- Deployment Complete ---"
