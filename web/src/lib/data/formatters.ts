/**
 * Pure presentation formatters for indicators and numerical outputs.
 * Safe for both Client Components and Server Components (no Node.js fs/path dependencies).
 */

export interface FormattedValue {
  display: string;
  accessibleLabel: string;
}

/**
 * Accessible formatter for values.
 * Non-negotiable: Missing data is strictly represented as unavailable ('—'), never zero!
 */
export function formatIndicatorValue(
  value: number | null | undefined,
  unit: string,
  decimals = 1
): FormattedValue {
  if (value === null || value === undefined) {
    return {
      display: '—',
      accessibleLabel: 'Data not available',
    };
  }

  if (unit === 'persons') {
    const formatted = Math.round(value).toLocaleString();
    return {
      display: formatted,
      accessibleLabel: `${formatted} persons`,
    };
  }

  if (unit === 'percent') {
    const formatted = value.toFixed(decimals);
    return {
      display: `${formatted}%`,
      accessibleLabel: `${formatted} percent`,
    };
  }

  if (unit === 'percentage_points') {
    const formatted = value > 0 ? `+${value.toFixed(decimals)}` : value.toFixed(decimals);
    return {
      display: `${formatted} pp`,
      accessibleLabel: `${formatted} percentage points`,
    };
  }

  if (unit === 'years') {
    const formatted = value.toFixed(decimals);
    return {
      display: `${formatted} yrs`,
      accessibleLabel: `${formatted} years`,
    };
  }

  return {
    display: value.toFixed(decimals),
    accessibleLabel: `${value.toFixed(decimals)} ${unit}`,
  };
}
