export interface DetectedAddress {
  line1: string;
  city: string;
  state: string;
  pincode: string;
  lat: number;
  lng: number;
}

/**
 * Reads the browser's current position, then reverse-geocodes it via OpenStreetMap
 * Nominatim (no API key needed) to prefill an address form. Only line1/city/state/
 * pincode are filled — label and line2 stay for the user to complete, per product
 * requirement that the rest is entered manually.
 */
export function getCurrentLocationAddress(): Promise<DetectedAddress> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Location is not supported on this device.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&addressdetails=1`,
            { headers: { Accept: 'application/json' } },
          );
          if (!res.ok) throw new Error('Could not look up your address.');
          const data = await res.json();
          const a = data.address ?? {};
          const line1 = [a.house_number, a.road || a.pedestrian || a.neighbourhood].filter(Boolean).join(' ') || (data.display_name?.split(',')[0] ?? '');
          resolve({
            line1,
            city: a.city || a.town || a.village || a.suburb || '',
            state: a.state || '',
            pincode: a.postcode || '',
            lat: latitude,
            lng: longitude,
          });
        } catch (err) {
          reject(err instanceof Error ? err : new Error('Could not look up your address.'));
        }
      },
      () => reject(new Error('Location access was denied. Please enter your address manually.')),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  });
}
