import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['en', 'ne', 'hi', 'sv', 'zh'],
  defaultLocale: 'en',
});