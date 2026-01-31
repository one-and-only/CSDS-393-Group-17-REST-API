import "dotenv/config";
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../generated/prisma/client.js';

const adapter = new PrismaMariaDb({
  host: process.env.DATABASE_HOST ?? "Failed to get host",
  user: process.env.DATABASE_USER ?? "Failed to get user",
  password: process.env.DATABASE_PASSWORD ?? "Failed to get password",
  database: process.env.DATABASE_NAME ?? "Failed to get database",
  connectionLimit: 16
});
const prisma = new PrismaClient({ adapter });

export { prisma }
