export const MATRIX_LANGUAGE = "en";

export function formatAmount(
  amount: string,
  currency: string | null,
  language: string = MATRIX_LANGUAGE,
) {
  const value = Number(amount);
  if (Number.isNaN(value)) {
    return currency ? `${amount} ${currency}` : amount;
  }

  try {
    if (!currency) {
      return new Intl.NumberFormat(language, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(value);
    }

    return new Intl.NumberFormat(language, {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return currency ? `${amount} ${currency}` : amount;
  }
}
