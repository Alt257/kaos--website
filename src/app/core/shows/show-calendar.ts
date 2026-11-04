import { Show, ShowVenue } from './show';

/** Fin de ligne imposée par la RFC 5545. */
const CRLF = '\r\n';

/** Identifiant du produit qui génère le calendrier. */
const PRODID = '-//K.A.O.S.//Site KAOS//FR';

/** Longueur maximale d'une ligne, en octets UTF-8, hors `CRLF` (RFC 5545 § 3.1). */
const MAX_LINE_OCTETS = 75;

const utf8 = new TextEncoder();

/**
 * Génère le contenu iCalendar (RFC 5545) d'un spectacle, à enregistrer dans un fichier `.ics`.
 *
 * Fonction pure : `now` fixe l'horodatage `DTSTAMP` (instant courant par défaut).
 * Les dates sont émises en UTC.
 */
export function toICalendar(show: Show, now: Date = new Date()): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:${PRODID}`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${show.id}`,
    `DTSTAMP:${formatUtc(now)}`,
    `DTSTART:${formatUtc(show.startAt)}`,
    `DTEND:${formatUtc(show.endAt)}`,
    `SUMMARY:${escapeText(show.title)}`,
    `DESCRIPTION:${escapeText(`${show.description}\n${show.url}`)}`,
    `LOCATION:${escapeText(formatLocation(show.venue))}`,
    `URL:${show.url}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map((line) => foldLine(line) + CRLF).join('');
}

/** Date au format UTC `YYYYMMDDTHHmmssZ`. */
function formatUtc(date: Date): string {
  return date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
}

/** Nom du lieu et adresse — ex. « Café la Brassée, 2522 rue Beaubien Est, Montréal QC H1Y 1G2, Canada ». */
function formatLocation({ name, address }: ShowVenue): string {
  const locality = [address.city, address.region, address.postalCode]
    .filter((part) => part !== undefined && part !== '')
    .join(' ');
  return [name, address.street, locality, address.country]
    .filter((part) => part !== undefined && part !== '')
    .join(', ');
}

/** Échappe une valeur de type TEXT (RFC 5545 § 3.3.11) : `\` d'abord, puis `;`, `,` et retours à la ligne. */
function escapeText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n');
}

/**
 * Plie une ligne de plus de 75 octets UTF-8 (RFC 5545 § 3.1) : chaque suite commence par
 * `CRLF` + espace. Ne coupe jamais au milieu d'un caractère multi-octet.
 */
function foldLine(line: string): string {
  const segments: string[] = [];
  let segment = '';
  let octets = 0;
  for (const char of line) {
    const size = utf8.encode(char).length;
    if (octets + size > MAX_LINE_OCTETS) {
      segments.push(segment);
      segment = ' ';
      octets = 1;
    }
    segment += char;
    octets += size;
  }
  segments.push(segment);
  return segments.join(CRLF);
}
