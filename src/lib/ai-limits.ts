import { db } from '@/lib/db';

const PER_USER_PER_DAY = 8;
const SITE_PER_DAY = 40;

// Returns a message if the limit is reached, otherwise records the request and returns null.
export async function takeAiTurn(userId: string, kind: string): Promise<string | null> {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const [mine, all] = await Promise.all([
    db.aiRequest.count({ where: { userId, createdAt: { gt: since } } }),
    db.aiRequest.count({ where: { createdAt: { gt: since } } }),
  ]);
  if (mine >= PER_USER_PER_DAY) {
    return `You used all ${PER_USER_PER_DAY} AI requests for today. Please try again tomorrow.`;
  }
  if (all >= SITE_PER_DAY) return 'The AI is very busy today. Please try again tomorrow.';

  await db.aiRequest.create({ data: { userId, kind } });
  return null;
}