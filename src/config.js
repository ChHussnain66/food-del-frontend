// Change these to suit your city and currency
export const DEFAULT_CENTER = [24.8607, 67.0011]; // Karachi
export const CURRENCY = '$';
// Address search only looks in this country ('pk' = Pakistan). Use '' to search worldwide.
export const GEOCODE_COUNTRY = 'pk';
export const money = (n) => `${CURRENCY}${Number(n || 0).toFixed(2)}`;

// Straight-line distance in km (same formula as the backend)
export function distanceKm(a, b) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
