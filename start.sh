#!/bin/sh

# Run migrations
# We need to ensure DATABASE_URL is set
echo "Running database migrations..."
npx prisma migrate deploy

# Start MCP Server in background
echo "Starting MCP Server..."
node dist-mcp/mcp-sse-server.cjs &

# Start Next.js (foreground)
echo "Starting Next.js..."
exec node server.js