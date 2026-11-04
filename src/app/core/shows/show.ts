/** Adresse postale d'un lieu de spectacle */
export interface ShowVenueAddress {
  /** Numéro et voie — ex. '2522 rue Beaubien Est' */
  readonly street: string;
  /** Code postal — ex. 'H1Y 1G2' */
  readonly postalCode: string;
  /** Ville — ex. 'Montréal' */
  readonly city: string;
  /** Province ou région, abrégée — ex. 'QC' */
  readonly region?: string;
  /** Pays — ex. 'Canada' */
  readonly country?: string;
}

/** Position géographique en degrés décimaux (WGS 84) */
export interface GeoLocation {
  /** Latitude, dans [-90, 90] */
  readonly latitude: number;
  /** Longitude, dans [-180, 180] */
  readonly longitude: number;
}

/** Informations sur le lieu de spectacle */
export interface ShowVenue {
  /** Nom du lieu — ex. 'La Brassée' */
  readonly name: string;
  /** site web du lieu */
  readonly url: string;
  /** Adresse postale du lieu */
  readonly address: ShowVenueAddress;
  /** Position du lieu, pour le placer sur une carte */
  readonly location: GeoLocation;
}

/** Informations d'un spectacle d'impro */
export interface Show {
  /** UUID */
  readonly id: string;
  /** Date et heure du show */
  readonly startAt: Date;
  /** Date et heure de fin du show — postérieure à `startAt`. */
  readonly endAt: Date;
  /** Intitulé complet du show — ex. 'Cabaret KAOS-tic !'. */
  readonly title: string;
  /** Description de l'évènement — ex. 'Cabaret d'impro en 2 parties de 45 min'. */
  readonly description: string;
  /** Page du spectacle. */
  readonly url: string;
  /** Lieu où se déroule le spectacle */
  readonly venue: ShowVenue;
}
