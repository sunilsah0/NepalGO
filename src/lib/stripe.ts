import Stripe from 'stripe';

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY ?? '';
  if (!key.startsWith('sk_test_')) {
    throw new Error('NepalGo is in fake-money mode. STRIPE_SECRET_KEY must start with sk_test_');
  }
  return new Stripe(key);
}