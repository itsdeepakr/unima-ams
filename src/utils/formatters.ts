// UNIMA Madagascar AMS
// Standardized Aquaculture Data Formatters
// Aligned with UNIMA Localization Specs:
// - Space as thousands separator: 250 000 instead of 250,000 or 250.000
// - Maximum 2 decimal places

/**
 * Format a number with spaces as thousands separator and optional fixed decimal places.
 * Example: formatNumber(250000) -> "250 000"
 * Example: formatNumber(1250000.5, 1) -> "1 250 000.5"
 * Example: formatNumber(8.546, 2) -> "8.55"
 */
export function formatNumber(
  value: number | string | null | undefined,
  decimals: number = 0
): string {
  if (value === null || value === undefined || value === '') return '0';
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return '0';

  const fixed = decimals > 0 ? num.toFixed(decimals) : Math.round(num).toString();
  const parts = fixed.split('.');
  // Add spaces every 3 digits
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return parts.join('.');
}

/**
 * Format counts (integers) with thousands space separator.
 * Example: formatCount(840000) -> "840 000"
 */
export function formatCount(value: number | string | null | undefined): string {
  return formatNumber(value, 0);
}

/**
 * Format biomass or weights in kg or mg with max 2 decimals.
 * Example: formatWeight(12.456, 'kg') -> "12.46 kg"
 * Example: formatWeight(8.5, 'mg') -> "8.5 mg"
 */
export function formatWeight(
  value: number | string | null | undefined,
  unit: string = 'kg',
  decimals: number = 2
): string {
  return `${formatNumber(value, decimals)} ${unit}`;
}

/**
 * Format percentage with 1 or 2 decimals.
 * Example: formatPercent(92.45) -> "92.5%"
 */
export function formatPercent(
  value: number | string | null | undefined,
  decimals: number = 1
): string {
  return `${formatNumber(value, decimals)}%`;
}
