/** Adresse postale d'un lieu de spectacle */
export interface ShowVenueAddress {
  /** Numéro et voie — ex. '12 rue de la Paix' */
  readonly street: string;
  /** Code postal — ex. '75002' */
  readonly postalCode: string;
  /** Ville — ex. 'Paris' */
  readonly city: string;
  /** Pays — omis pour un lieu en France */
  readonly country?: string;
}

/** Informations sur le lieu de spectacle */
export interface ShowVenue {
  /** Nom du lieu — ex. 'La Brassée' */
  readonly name: string;
  /** site web du lieu */
  readonly url: string;
  /** Adresse postale du lieu */
  readonly address: ShowVenueAddress;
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
