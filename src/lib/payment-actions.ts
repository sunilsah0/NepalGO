'use server';

import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { db } from '@/lib/db';
import { getStripe } from '@/lib/stripe';

export async function payBooking(bookingId: string, locale: string) {
  const session = await auth();
  if (!session?.user) redirect(`/${locale}/login`);

  const booking = await db.booking.findUnique({
    where: { id: bookingId },
    include: { listing: true },
  });
  if (!booking || booking.userId !== session.user.id) throw new Error('Not allowed');
  if (booking.status === 'CANCELLED' || booking.paymentStatus === 'PAID') {
    redirect(`/${locale}/bookings`);
  }

  const base = process.env.APP_URL ?? 'http://localhost:3000';
  const checkout = await getStripe().checkout.sessions.create({
    mode: 'payment',
    line_items: [
      {
        quantity: booking.guests,
        price_data: {
          currency: 'usd',
          unit_amount: booking.listing.priceUsd * 100,
          product_data: { name: booking.listing.title },
        },
      },
    ],
    metadata: { bookingId: booking.id },
    success_url: `${base}/${locale}/bookings?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/${locale}/bookings`,
  });

  await db.booking.update({
    where: { id: booking.id },
    data: { stripeSessionId: checkout.id },
  });

  redirect(checkout.url!);
}