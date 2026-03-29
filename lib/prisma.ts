import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

const url = process.env.DATABASE_URL || 'postgresql://postgres:postgrespassword@localhost:5433/agent_tickets_db';

console.log('Initializing Prisma Client for Postgres with Adapter');

let prismaInstance: PrismaClient;

if (!globalForPrisma.prisma) {
  const pool = new pg.Pool({ connectionString: url });
  const adapter = new PrismaPg(pool as any);
  prismaInstance = new PrismaClient({ adapter });
} else {
  prismaInstance = globalForPrisma.prisma;
}

export const prisma = prismaInstance;

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
