// Free OpenStreetMap preview (no API key needed)
export default function MapEmbed({ lat, lng }) {
  if (lat == null || lng == null) return null;
  const d = 0.008;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - d},${lat - d},${lng + d},${lat + d}&layer=mapnik&marker=${lat},${lng}`;
  return <iframe className="map-embed" title="map" src={src} loading="lazy" />;
}
