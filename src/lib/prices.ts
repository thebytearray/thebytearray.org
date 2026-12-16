// Google Play prices for the paid apps: one US dollar price for every region.
// Update it here when the price changes on Play.
import type { App, AppSlug } from '../data/apps';

export interface Price {
  amount: string;
  currency: string;
}

const prices: Partial<Record<AppSlug, Price[]>> = {
  'convertit-pro': [{ amount: '4.99', currency: 'USD' }],
};

/** The app's Play prices; empty for free apps. */
export const getPrices = (app: App): Price[] => (app.paid && prices[app.slug]) || [];

/** A price as shoppers see it, for example "$4.99". Whole amounts drop
 * the ".00" so every price reads in one format. */
export const formatPrice = ({ amount, currency }: Price) => {
  const value = Number(amount);
  const digits = Number.isInteger(value) ? 0 : 2;
  return new Intl.NumberFormat('en', {
    style: 'currency',
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
};
