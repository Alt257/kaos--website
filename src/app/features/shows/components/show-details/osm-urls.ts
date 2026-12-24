import { GeoLocation } from '../../../../core/shows/show';

const OSM_ORIGIN = 'https://www.openstreetmap.org';

/** Demi-largeur, en degrés, de la zone affichée autour du lieu (≈ 500 m en latitude). */
const BBOX_HALF_SPAN = 0.005;

/** Niveau de zoom du lien « Ouvrir dans OpenStreetMap ». */
const LINK_ZOOM = 17;

/** Rend une coordonnée sans bruit flottant (6 décimales ≈ 10 cm). */
function coordinate(value: number): string {
  return String(Number(value.toFixed(6)));
}

/**
 * URL d'intégration (`<iframe>`) d'une carte OpenStreetMap centrée sur `location`,
 * avec un marqueur sur le point.
 */
export function osmEmbedUrl({ latitude, longitude }: GeoLocation): string {
  const bbox = [
    longitude - BBOX_HALF_SPAN,
    latitude - BBOX_HALF_SPAN,
    longitude + BBOX_HALF_SPAN,
    latitude + BBOX_HALF_SPAN,
  ]
    .map(coordinate)
    .join(',');
  const params = new URLSearchParams({
    bbox,
    layer: 'mapnik',
    marker: `${coordinate(latitude)},${coordinate(longitude)}`,
  });
  return `${OSM_ORIGIN}/export/embed.html?${params}`;
}

/** URL de la page OpenStreetMap qui pointe `location`, à ouvrir dans un nouvel onglet. */
export function osmLinkUrl({ latitude, longitude }: GeoLocation): string {
  const lat = coordinate(latitude);
  const lon = coordinate(longitude);
  const params = new URLSearchParams({ mlat: lat, mlon: lon });
  return `${OSM_ORIGIN}/?${params}#map=${LINK_ZOOM}/${lat}/${lon}`;
}
