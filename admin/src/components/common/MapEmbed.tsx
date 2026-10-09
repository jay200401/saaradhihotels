import { Box, Link } from '@mui/material';

/**
 * Lightweight map preview via OpenStreetMap's embeddable iframe — no API key,
 * no JS map library. Shows a marker at the given coordinates. Used to render a
 * delivery address location directly instead of raw lat/lng numbers.
 */
export default function MapEmbed({ lat, lng, height = 200, zoomDelta = 0.006 }: { lat: number; lng: number; height?: number; zoomDelta?: number }) {
  const bbox = `${lng - zoomDelta},${lat - zoomDelta},${lng + zoomDelta},${lat + zoomDelta}`;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`;
  const full = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`;

  return (
    <Box>
      <Box sx={{ borderRadius: 2, overflow: 'hidden', border: '1px solid rgba(0,0,0,0.1)' }}>
        <Box component="iframe" title="Location map" src={src} loading="lazy"
          sx={{ width: '100%', height, border: 0, display: 'block' }} />
      </Box>
      <Link href={full} target="_blank" rel="noopener" sx={{ fontSize: '0.72rem', display: 'inline-block', mt: 0.5 }}>
        Open larger map ↗
      </Link>
    </Box>
  );
}
