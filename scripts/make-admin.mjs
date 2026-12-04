import { PrismaClient } from '@prisma/client';

const email = (process.argv[2] ?? '').toLowerCase();
if (!email) {
  console.log('Usage: node --env-file=.env scripts/make-admin.mjs admin@test.com');
  process.exit(1);
}

const db = new PrismaClient();
const user = await db.user.findUnique({ where: { email } });

if (!user) {
  console.log('No user with that email. Sign up first.');
} else {
  await db.user.update({ where: { id: user.id }, data: { role: 'ADMIN' } });
  console.log(`${email} is now ADMIN. Log out and log in again.`);
}

await db.$disconnect();