import { db } from '@/lib/db';
import { getStripe } from '@/lib/stripe';

export async function confirmPayment(sessionId: string, userId: string) {
  const checkout = await getStripe().checkout.sessions.retrieve(sessionId);
  const bookingId = checkout.metadata?.bookingId;
  if (checkout.payment_status !== 'paid' || !bookingId) return;

  await db.booking.updateMany({
    where: { id: bookingId, userId, stripeSessionId: sessionId, paymentStatus: 'UNPAID' },
    data: { paymentStatus: 'PAID', paidAt: new Date() },
  });
}