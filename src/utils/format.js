const numberFormatter = new Intl.NumberFormat('en-US');
const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export function formatNumber(value) {
  return numberFormatter.format(value);
}

export function formatCurrency(value) {
  return currencyFormatter.format(value);
}

export function formatPercent(value) {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
}

const currencyValueFormatters = new Map();

export function formatCurrencyValue(value, currency = 'USD') {
  if (!currencyValueFormatters.has(currency)) {
    currencyValueFormatters.set(
      currency,
      new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 2 }),
    );
  }
  return currencyValueFormatters.get(currency).format(value);
}
