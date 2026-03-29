"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
require("dotenv/config");
const client_1 = require("@prisma/client");
const adapter_pg_1 = require("@prisma/adapter-pg");
const pg_1 = __importDefault(require("pg"));
const globalForPrisma = global;
const url = process.env.DATABASE_URL || 'postgresql://postgres:postgrespassword@localhost:5433/agent_tickets_db';
console.log('Initializing Prisma Client for Postgres with Adapter');
let prismaInstance;
if (!globalForPrisma.prisma) {
    const pool = new pg_1.default.Pool({ connectionString: url });
    const adapter = new adapter_pg_1.PrismaPg(pool);
    prismaInstance = new client_1.PrismaClient({ adapter });
}
else {
    prismaInstance = globalForPrisma.prisma;
}
exports.prisma = prismaInstance;
if (process.env.NODE_ENV !== 'production')
    globalForPrisma.prisma = exports.prisma;
