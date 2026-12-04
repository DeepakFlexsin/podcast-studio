import "server-only";
import { Prisma, PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const SCHEMA_KEY = Object.keys(Prisma.ModelName).join(",");
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient; prismaKey?: string };

function createClient() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: true },
  });
  const adapter = new PrismaPg(pool);
  return new PrismaClient({ adapter });
}

const cached = globalForPrisma.prismaKey === SCHEMA_KEY ? globalForPrisma.prisma : undefined;
if (!cached && globalForPrisma.prisma) void globalForPrisma.prisma.$disconnect().catch(() => {});

export const db = cached ?? createClient();
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
  globalForPrisma.prismaKey = SCHEMA_KEY;
}
