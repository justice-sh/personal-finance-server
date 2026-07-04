import { pgEnum } from 'drizzle-orm/pg-core';

// ISO currency code (e.g., 'NGN', 'USD)
export enum Currency {
  NGN = 'NGN',
}

export enum CurrencySymbol {
  NGN = '₦',
}

export const pgCurrency = pgEnum('currency', Object.values(Currency) as [Currency]);

export const pgCurrencySymbol = pgEnum('currency_symbol', Object.values(CurrencySymbol) as [CurrencySymbol]);
