import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const [emailArg, password, name = 'Admin'] = process.argv.slice(2);

if (!emailArg || !password || password.length < 8) {
  console.log('Usage: node --env-file=.env scripts/create-admin.mjs email password "Name"');
  console.log('The password needs at least 8 characters.');
  process.exit(1);
}

const db = new PrismaClient();
const email = emailArg.toLowerCase();
const passwordHash = await bcrypt.hash(password, 10);

await db.user.upsert({
  where: { email },
  update: { role: 'ADMIN', passwordHash },
  create: { email, name, passwordHash, role: 'ADMIN' },
});

console.log(`Done. ${email} is ADMIN. Log in at /en/login with that email and password.`);
await db.$disconnect();