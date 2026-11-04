import { Show } from './show';
import { toICalendar } from './show-calendar';

const SHOW: Show = {
  id: 'show-42',
  title: 'Cabaret KAOS',
  startAt: new Date('2026-11-03T19:30-05:00'),
  endAt: new Date('2026-11-03T21:10-05:00'),
  description: "Cabaret d'impro en 2 parties",
  url: 'https://example.org/scene',
  venue: {
    name: 'Café la Brassée',
    url: 'https://example.org/',
    address: {
      street: '2522 rue Beaubien Est',
      postalCode: 'H1Y 1G2',
      city: 'Montréal',
      region: 'QC',
      country: 'Canada',
    },
    location: { latitude: 45.5492, longitude: -73.5912 },
  },
};

/** Horodatage fixe pour `DTSTAMP`, donné à une heure locale non UTC. */
const NOW = new Date('2026-10-01T08:05:09+02:00');

/** Lignes physiques du calendrier (sans la fin de ligne finale). */
function rawLinesOf(ics: string): string[] {
  return ics.split('\r\n').slice(0, -1);
}

/** Contenu déplié (RFC 5545 § 3.1) : retire chaque `CRLF` suivi d'un espace. */
function unfold(ics: string): string {
  return ics.replace(/\r\n /g, '');
}

/** Lignes logiques du calendrier, une fois dépliées. */
function linesOf(ics: string): string[] {
  return rawLinesOf(unfold(ics));
}

/** Valeur de la propriété `name`, ou `undefined` si absente. */
function property(ics: string, name: string): string | undefined {
  const line = linesOf(ics).find((l) => l.startsWith(`${name}:`));
  return line?.slice(name.length + 1);
}

describe('toICalendar', () => {
  const ics = toICalendar(SHOW, NOW);

  it("utilise l'identifiant du spectacle comme UID", () => {
    expect(property(ics, 'UID')).toBe('show-42');
  });

  it('émet DTSTART, DTEND et DTSTAMP en UTC', () => {
    expect(property(ics, 'DTSTART')).toBe('20261104T003000Z');
    expect(property(ics, 'DTEND')).toBe('20261104T021000Z');
    expect(property(ics, 'DTSTAMP')).toBe('20261001T060509Z');
  });

  it('contient le titre, la description, le lieu et le lien', () => {
    expect(property(ics, 'SUMMARY')).toBe('Cabaret KAOS');
    expect(property(ics, 'DESCRIPTION')).toBe(
      "Cabaret d'impro en 2 parties\\nhttps://example.org/scene",
    );
    expect(property(ics, 'LOCATION')).toBe(
      'Café la Brassée\\, 2522 rue Beaubien Est\\, Montréal QC H1Y 1G2\\, Canada',
    );
    expect(property(ics, 'URL')).toBe('https://example.org/scene');
  });

  it('déclare la version et le producteur', () => {
    expect(property(ics, 'VERSION')).toBe('2.0');
    expect(property(ics, 'PRODID')).toBeTruthy();
  });

  it('imbrique correctement VEVENT dans VCALENDAR', () => {
    const markers = linesOf(ics).filter((l) => l.startsWith('BEGIN:') || l.startsWith('END:'));
    expect(markers).toEqual(['BEGIN:VCALENDAR', 'BEGIN:VEVENT', 'END:VEVENT', 'END:VCALENDAR']);
  });

  it('termine toutes les lignes par CRLF', () => {
    expect(ics.endsWith('\r\n')).toBe(true);
    expect(ics.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
  });

  describe('échappement des textes', () => {
    const special: Show = {
      ...SHOW,
      title: 'Impro; rires, et \\n chaos',
      description: 'Ligne 1\nLigne 2, suite; fin',
      venue: {
        ...SHOW.venue,
        name: 'Salle A; B',
        address: { street: '1, rue X', postalCode: 'H1Y 1G2', city: 'Montréal' },
      },
    };
    const escaped = toICalendar(special, NOW);

    it('échappe \\ en premier, puis ; et , dans SUMMARY', () => {
      expect(property(escaped, 'SUMMARY')).toBe('Impro\\; rires\\, et \\\\n chaos');
    });

    it('échappe les retours à la ligne, ; et , dans DESCRIPTION', () => {
      expect(property(escaped, 'DESCRIPTION')).toBe(
        'Ligne 1\\nLigne 2\\, suite\\; fin\\nhttps://example.org/scene',
      );
    });

    it("échappe le nom et l'adresse du lieu dans LOCATION", () => {
      expect(property(escaped, 'LOCATION')).toBe('Salle A\\; B\\, 1\\, rue X\\, Montréal H1Y 1G2');
    });
  });

  describe('pliage des lignes', () => {
    // `DESCRIPTION:` (12 octets) + 62 « a » = 74 octets : le « é » (2 octets) ne tient plus.
    const description = 'a'.repeat(62) + 'é'.repeat(100);
    const folded = toICalendar({ ...SHOW, description }, NOW);
    const octets = (line: string) => new TextEncoder().encode(line).length;

    it('ne produit aucune ligne de plus de 75 octets', () => {
      for (const line of rawLinesOf(folded)) {
        expect(octets(line)).toBeLessThanOrEqual(75);
      }
    });

    it('ne coupe pas un caractère multi-octet', () => {
      const lines = rawLinesOf(folded);
      const start = lines.findIndex((l) => l.startsWith('DESCRIPTION:'));
      expect(lines[start]).toBe('DESCRIPTION:' + 'a'.repeat(62));
      expect(lines[start + 1]).toMatch(/^ é+$/);
    });

    it('restitue le contenu original une fois déplié', () => {
      expect(property(folded, 'DESCRIPTION')).toBe(`${description}\\nhttps://example.org/scene`);
    });
  });
});
