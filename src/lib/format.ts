const inrFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatInrPrice(value: number | null): string {
  if (value === null) {
    return '—';
  }
  return `₹${inrFormatter.format(value)}`;
}

export function formatSignedPct(value: number | null): string {
  if (value === null) {
    return '—';
  }
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

export function formatVolumeRatio(value: number | null): string {
  if (value === null) {
    return '—';
  }
  return `${value.toFixed(2)}x`;
}
