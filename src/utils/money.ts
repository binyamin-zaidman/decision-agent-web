// Money is stored in agorot (integer) to avoid float errors.
// These are the single place that knows the agorot <-> shekels conversion.

export function agorotToShekels(agorot: number): number {
  return agorot / 100;
}

export function formatShekels(agorot: number): string {
  return `₪${agorotToShekels(agorot).toFixed(2)}`;
}
