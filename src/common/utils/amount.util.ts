import { Prettify } from '@/types/utils';

type Options = Prettify<
  Pick<
    Intl.NumberFormatOptions,
    'currency' | 'style' | 'currencyDisplay' | 'maximumFractionDigits' | 'minimumFractionDigits'
  > & { isCrypto?: boolean }
>;

export const AmountUtil = {
  /**
   * Format amount into currency string
   *
   * @example
   * ```ts
   * formatAmount(12345.6789, { currency: 'eur' }) // €12,345.6789
   * formatAmount(12345.6789, { currency: 'ngn' }) // ₦12,345.6789
   * formatAmount(12345.6789, { currency: 'usd' }) // $12,345.6789
   * formatAmount(12345.6789, { currency: 'usdc', isCrypto: true }) // 12,345.6789 USDC
   * formatAmount(0.000012345, { currency: 'btc', isCrypto: true }) // 0.00001235 BTC
   * formatAmount(0.000012345, { style: 'decimal' }) // 0.000012345
   * formatAmount(12345.6789, { style: 'decimal' }) // 12,345.6789
   * ```
   *
   * - If `isCrypto` is true, the currency symbol will be appended after the amount.
   * - If `style` is set to `decimal`, the amount will be formatted as a plain number without currency symbol.
   *
   * - Ensure to provide `isCrypto:true` for non-fiat currencies else it would throw an error.
   *
   * @param amount to be formatted
   * @param options Options for formatting
   * @returns Formatted amount string
   */
  formatAmount(amount: string | number, { isCrypto, ...options }: Options = {}): string {
    const currency = options.currency;

    if (isCrypto) {
      options.style = 'decimal';
      options.currency = undefined;
    } else {
      options.style = options.style || 'currency';
      options.currency = options.currency || 'usd'; // Currency code is required if style is currency
    }

    const formatted = new Intl.NumberFormat('en-US', {
      currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: 2,
      maximumFractionDigits: 8,
      ...options,
    }).format(Number(amount));

    return currency && isCrypto ? `${formatted} ${currency.toUpperCase()}` : formatted;
  },

  formatAmountOptional(amount: string | number | null | undefined, options: Options = {}): string | null | undefined {
    if (amount === null || amount === undefined || amount === '') return undefined;
    return AmountUtil.formatAmount(amount, options);
  },
};
