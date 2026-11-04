import { Show, ShowVenue } from './show';

/** Fin de ligne imposée par la RFC 5545. */
const CRLF = '\r\n';

/** Identifiant du produit qui génère le calendrier. */
const PRODID = '-//K.A.O.S.//Site KAOS//FR';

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
    `SUMMARY:${show.title}`,
    `DESCRIPTION:${show.description}\\n${show.url}`,
    `LOCATION:${formatLocation(show.venue)}`,
    `URL:${show.url}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map((line) => line + CRLF).join('');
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
