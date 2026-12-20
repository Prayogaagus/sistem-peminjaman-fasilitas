import "server-only";
import { Prisma } from "@/generated/prisma/client";

const unavailableCodes = new Set(["P1001", "P1002", "P1017", "P2024"]);
export function databaseTidakTersedia(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) return unavailableCodes.has(error.code);
  return error instanceof Prisma.PrismaClientInitializationError &&
    unavailableCodes.has(error.errorCode ?? "");
}
