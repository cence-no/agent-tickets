#!/bin/bash
set -e

# --- Configuration ---
AZ_RESOURCE_GROUP="rg-agent-tickets"
AZ_REGION="norwayeast"
SERVER_NAME="kegan-postgres-server"
DB_NAME="agent_tickets_db"
WEB_SERVICE_NAME="agent-tickets-web"
MCP_SERVICE_NAME="agent-tickets-mcp"
ACR_NAME="keganrepo"
IMAGE_TAG=$(date +%Y%m%d%H%M%S)
# Reuse the same image name but generic service name in repo
IMAGE_NAME="${ACR_NAME}.azurecr.io/agent-tickets:${IMAGE_TAG}"

echo "--- Deploying Agent Tickets (Web + MCP) to Azure Container Apps ---"

# Debug: List files
ls -la

# 1. Ensure Database Exists
echo "Checking/Creating Database: ${DB_NAME}..."
az postgres flexible-server db create --resource-group $AZ_RESOURCE_GROUP --server-name $SERVER_NAME --database-name $DB_NAME || echo "Database may already exist."

# 2. Update Schema for Production Build (Postgres)
# We temporarily modify schema.prisma to use postgresql for the build
cp prisma/schema.prisma prisma/schema.prisma.bak
sed -i 's/provider = "sqlite"/provider = "postgresql"/g' prisma/schema.prisma

# 3. Build & Push Docker Image
echo "Building Docker Image: ${IMAGE_NAME}..."
# We need to ensure the build context includes the modified schema
az acr build --registry $ACR_NAME --image $IMAGE_NAME .

# 4. Revert Schema
mv prisma/schema.prisma.bak prisma/schema.prisma

# Common Env Vars
DB_URL="postgresql://keganuser:gn4Yq.hze477h69tMxJU@${SERVER_NAME}.postgres.database.azure.com:5432/${DB_NAME}?sslmode=require"

# 5. Deploy Web Service (Next.js)
echo "Deploying Web Service: ${WEB_SERVICE_NAME}..."
az containerapp up \
  --name $WEB_SERVICE_NAME \
  --resource-group $AZ_RESOURCE_GROUP \
  --image $IMAGE_NAME \
  --location $AZ_REGION \
  --env-vars "DATABASE_URL=${DB_URL}" "NODE_ENV=production" \
  --ingress external \
  --target-port 3000

# 6. Deploy MCP Service (SSE Server)
echo "Deploying MCP Service: ${MCP_SERVICE_NAME}..."
az containerapp up \
  --name $MCP_SERVICE_NAME \
  --resource-group $AZ_RESOURCE_GROUP \
  --image $IMAGE_NAME \
  --location $AZ_REGION \
  --env-vars "DATABASE_URL=${DB_URL}" "NODE_ENV=production" "MCP_STANDALONE=true" \
  --ingress external \
  --target-port 3001

echo "--- Deployment Complete ---"
echo "Web URL: $(az containerapp show --name $WEB_SERVICE_NAME --resource-group $AZ_RESOURCE_GROUP --query properties.configuration.ingress.fqdn -o tsv)"
echo "MCP URL: $(az containerapp show --name $MCP_SERVICE_NAME --resource-group $AZ_RESOURCE_GROUP --query properties.configuration.ingress.fqdn -o tsv)"
