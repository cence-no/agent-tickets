#!/bin/bash
set -e

# --- Configuration ---
AZ_RESOURCE_GROUP="rg-agent-tickets"
SERVER_NAME="kegan-postgres-server"

# Database Credentials
DB_USER="kegan-user"
DB_PASS="gn4Yq.hze477h69tMxJU"
DB_NAME="agent_tickets_db"

echo "--- Azure PostgreSQL Migration Helper for Agent Tickets ---"

# 1. Get Local IP Address
echo "Fetching local IP address..."
MY_IP=$(curl -s https://api.ipify.org)
RULE_NAME="AllowLocalIP_$(date +%s)"

echo "Adding firewall rule for IP: $MY_IP"
az postgres flexible-server firewall-rule create \
    --resource-group $AZ_RESOURCE_GROUP \
    --name $SERVER_NAME \
    --rule-name $RULE_NAME \
    --start-ip-address $MY_IP \
    --end-ip-address $MY_IP

# Ensure cleanup on exit
cleanup() {
    echo "Removing firewall rule..."
    az postgres flexible-server firewall-rule delete \
        --resource-group $AZ_RESOURCE_GROUP \
        --name $SERVER_NAME \
        --rule-name $RULE_NAME \
        --yes || true
}
trap cleanup EXIT

# 2. Run Migration
echo "Running Prisma Migration..."
export DATABASE_URL="postgresql://${DB_USER}:${DB_PASS}@${SERVER_NAME}.postgres.database.azure.com:5432/${DB_NAME}?sslmode=require"

npx prisma migrate deploy

echo "--- Migration Complete ---"
