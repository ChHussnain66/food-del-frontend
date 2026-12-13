// Change these to suit your city and currency
export const DEFAULT_CENTER = [24.8607, 67.0011]; // Karachi
export const CURRENCY = 'Rs';
// Address search only looks in this country ('pk' = Pakistan). Use '' to search worldwide.
export const GEOCODE_COUNTRY = 'pk';
export const money = (n) => `${CURRENCY} ${Math.round(Number(n || 0)).toLocaleString('en-PK')}`;

// Straight-line distance in km (same formula as the backend)
export function distanceKm(a, b) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
