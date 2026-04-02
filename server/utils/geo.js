/**
 * Geolocation utilities for Food2Charity
 * Haversine formula for real-world distance between GPS coordinates
 */

/**
 * Calculate distance between two GPS points using the Haversine formula
 * @param {number} lat1 - Latitude of point 1
 * @param {number} lon1 - Longitude of point 1
 * @param {number} lat2 - Latitude of point 2
 * @param {number} lon2 - Longitude of point 2
 * @returns {number} Distance in kilometres
 */
function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c * 10) / 10; // 1 decimal place
}

/**
 * Parse coordinates from a location string
 * Handles formats like:
 *   "Mumbai (19.0760, 72.8777)"
 *   "19.0760, 72.8777"
 *   "(19.0760, 72.8777)"
 * @param {string} locationStr
 * @returns {{ lat: number, lng: number } | null}
 */
function parseCoords(locationStr) {
  if (!locationStr) return null;
  const match = locationStr.match(/(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)/);
  if (match) {
    const lat = parseFloat(match[1]);
    const lng = parseFloat(match[2]);
    if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return { lat, lng };
    }
  }
  return null;
}

module.exports = { haversineDistance, parseCoords };
