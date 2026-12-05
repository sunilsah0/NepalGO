import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();
const users = await db.user.findMany({
  select: { email: true, role: true, createdAt: true },
  orderBy: { createdAt: 'asc' },
});
console.table(users);
await db.$disconnect();