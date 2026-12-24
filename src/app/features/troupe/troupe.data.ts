/** Titre et texte d'un bloc de présentation */
export interface TroupeText {
  readonly title: string;
  /** Texte en Markdown — un simple retour à la ligne est conservé à l'affichage */
  readonly body: string;
}

/** Contenu de la section « à propos » */
export interface TroupeAboutContent {
  /** Accroche affichée au-dessus du titre */
  readonly label: string;
  readonly title: string;
  readonly highlights: readonly TroupeText[];
}

export const TROUPE_PRESENTATION: TroupeText = {
  title: 'Troupe d’improvisation théâtrale',
  body: `
Une joyeuse dose de **K.A.O.S.** sur la scène, c'est nous !
Tous les mois au café « la Brassée » retrouvez notre show récurrent : **le Kabaret K.A.O.S. !**
Spectacle en 2 parties de 45 minutes — un cabaret d'impro avec une surprise en 2ième partie !
`,
};

export const TROUPE_ABOUT: TroupeAboutContent = {
  label: 'Impro, scène & énergie collective',
  title: 'Une troupe qui joue avec l’inattendu',
  highlights: [
    {
      title: '🎭 Un(e) animateur(ice) surprise à chaque fois',
      body: `Chaque membre du K.A.O.S. a la possibilité d'annimer notre cabaret mensuel et créer son concept pour la 2ieme partie.`,
    },
    {
      title: '⚡ Un spectacle vivant !',
      body: `
La troupe est née de l'envie de bousculer les codes habituels de l'impro — vous serez prévenus !
⚠️ ATTENTION – Risque de débordement créatif ! ⚠️
`,
    },
    {
      title: '🤝 Une invitation au public',
      body: `Le public a non seulement un rôle à jouer pour influencer les improvisations mais peut aussi être invité à monter sur scène pour participer avec respect et bienveillance.`,
    },
  ],
};
