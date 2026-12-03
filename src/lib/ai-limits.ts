import { db } from '@/lib/db';

export const PER_USER_PER_DAY = 8;
const SITE_PER_DAY = 40;

export type AiLimit = { key: 'aiUserLimit' | 'aiSiteLimit'; n: number };

// Returns the limit that was hit, otherwise records the request and returns null.
export async function takeAiTurn(userId: string, kind: string): Promise<AiLimit | null> {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const [mine, all] = await Promise.all([
    db.aiRequest.count({ where: { userId, createdAt: { gt: since } } }),
    db.aiRequest.count({ where: { createdAt: { gt: since } } }),
  ]);
  if (mine >= PER_USER_PER_DAY) return { key: 'aiUserLimit', n: PER_USER_PER_DAY };
  if (all >= SITE_PER_DAY) return { key: 'aiSiteLimit', n: SITE_PER_DAY };

  await db.aiRequest.create({ data: { userId, kind } });
  return null;
}