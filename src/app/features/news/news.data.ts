/** Contenu d'une actualité */
export interface NewsContent {
  /** Accroche affichée au-dessus du titre */
  readonly label: string;
  readonly title: string;
  /** Texte de l'actualité, en Markdown */
  readonly body: string;
  /** Ligne d'emojis affichée en grand sous le texte */
  readonly emojis?: string;
}

/** Actualité affichée sur l'accueil — contenu réel, en attendant le backend. */
export const CURRENT_NEWS: NewsContent = {
  label: '✅️ ˚✧[**Rendez-vous en 2027 !**]✧˚ ٩(^ᗜ^ )و ´-',
  title: 'Joyeuses fêtes !',
  body: `
On a adoré jouer pour vous en 2026 !

**Merci d'être venu nous voir.**

***Le Kabaret K.A.O.S. reprend en janvier 2027 — Toujours 1 fois par mois !***

J'sais pas vous, mais nous on a hâte !
En attendant, on vous souhaite de **joyeuses fêtes** !!!
`,
  emojis: '☃︎🎅🎄❄️☃️🎁🦌',
};
