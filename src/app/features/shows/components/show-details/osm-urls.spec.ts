import { osmEmbedUrl, osmLinkUrl } from './osm-urls';

const BRASSEE = { latitude: 45.5492, longitude: -73.5912 };

describe('osmEmbedUrl', () => {
  const url = new URL(osmEmbedUrl(BRASSEE));

  it("pointe vers la page d'intégration d'OpenStreetMap", () => {
    expect(url.origin).toBe('https://www.openstreetmap.org');
    expect(url.pathname).toBe('/export/embed.html');
  });

  it('place le marqueur sur le lieu', () => {
    expect(url.searchParams.get('marker')).toBe('45.5492,-73.5912');
  });

  it('encadre le point par la bbox (ouest, sud, est, nord)', () => {
    const [west, south, east, north] = (url.searchParams.get('bbox') ?? '').split(',').map(Number);

    expect(west).toBeLessThan(BRASSEE.longitude);
    expect(east).toBeGreaterThan(BRASSEE.longitude);
    expect(south).toBeLessThan(BRASSEE.latitude);
    expect(north).toBeGreaterThan(BRASSEE.latitude);
  });

  it('rend les coordonnées sans bruit flottant', () => {
    expect(url.searchParams.get('bbox')).toBe('-73.5962,45.5442,-73.5862,45.5542');
  });

  it('rend correctement les valeurs négatives et décimales', () => {
    const southern = new URL(osmEmbedUrl({ latitude: -33.8568, longitude: 151.2153 }));

    expect(southern.searchParams.get('marker')).toBe('-33.8568,151.2153');
  });
});

describe('osmLinkUrl', () => {
  it('pointe le lieu par mlat / mlon et centre la carte dessus', () => {
    const url = new URL(osmLinkUrl(BRASSEE));

    expect(url.origin).toBe('https://www.openstreetmap.org');
    expect(url.searchParams.get('mlat')).toBe('45.5492');
    expect(url.searchParams.get('mlon')).toBe('-73.5912');
    expect(url.hash).toBe('#map=17/45.5492/-73.5912');
  });

  it('rend correctement les valeurs négatives et décimales', () => {
    const url = new URL(osmLinkUrl({ latitude: -33.8568, longitude: 151.2153 }));

    expect(url.searchParams.get('mlat')).toBe('-33.8568');
    expect(url.searchParams.get('mlon')).toBe('151.2153');
  });
});
