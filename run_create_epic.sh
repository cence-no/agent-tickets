#!/bin/bash
set -e

AZ_RESOURCE_GROUP="rg-agent-tickets"
SERVER_NAME="kegan-postgres-server"
DB_USER="kegan-user"
DB_PASS="gn4Yq.hze477h69tMxJU"
DB_NAME="agent_tickets_db"

echo "Fetching local IP address..."
MY_IP=$(curl -s https://api.ipify.org)
RULE_NAME="AllowLocalIP_Epic_$(date +%s)"

echo "Adding firewall rule for IP: $MY_IP"
az postgres flexible-server firewall-rule create \
    --resource-group $AZ_RESOURCE_GROUP \
    --name $SERVER_NAME \
    --rule-name $RULE_NAME \
    --start-ip-address $MY_IP \
    --end-ip-address $MY_IP

cleanup() {
    echo "Removing firewall rule..."
    az postgres flexible-server firewall-rule delete \
        --resource-group $AZ_RESOURCE_GROUP \
        --name $SERVER_NAME \
        --rule-name $RULE_NAME \
        --yes || true
}
trap cleanup EXIT

export DATABASE_URL="postgresql://${DB_USER}:${DB_PASS}@${SERVER_NAME}.postgres.database.azure.com:5432/${DB_NAME}?schema=public&sslmode=require"
npx tsx create_epic.ts
