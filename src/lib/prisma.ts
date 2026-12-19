import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL belum diatur.");
  // Prisma binds timestamps in UTC. Keep PostgreSQL's parameter interpretation in UTC as well.
  return new PrismaClient({ adapter: new PrismaPg({ connectionString, options: "-c TimeZone=UTC" }) });
}

const globalPrisma = globalThis as typeof globalThis & { prisma?: PrismaClient };
export const prisma = globalPrisma.prisma ?? createClient();
if (process.env.NODE_ENV !== "production") globalPrisma.prisma = prisma;
