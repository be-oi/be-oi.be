/** Shared chrome/UI strings for components that take a `lang` prop. */

import { defaultLocale } from './i18n';
import type { Locale as SiteLocale } from './i18n';

export type Locale = SiteLocale;

export function resolveLocale(lang: string | undefined): Locale {
  if (lang === 'fr' || lang === 'nl' || lang === 'en' || lang === 'de') return lang;
  return defaultLocale;
}

export interface NavStrings {
  contest: string;
  internationalContests: string;
  faq: string;
  about: string;
  /** Brand label for the external training platform link. */
  lab: string;
  /** Accessible name; should mention that the link opens externally. */
  labAria: string;
  changeLanguage: string;
  openMenu: string;
  closeMenu: string;
}

export interface MailingListStrings {
  sectionAria: string;
  heading: string;
  intro: string;
  emailLabel: string;
  emailPlaceholder: string;
  submit: string;
  /** Button label while the request is in flight. */
  pending: string;
  /** Empty field, after submit. */
  empty: string;
  /** Client-side or HTTP 400: the address was rejected. */
  invalid: string;
  already: string;
  success: string;
  /** HTTP 429. */
  rateLimit: string;
  /** Browser reports no network. */
  offline: string;
  /**
   * Request aborted after the client timeout.
   * `{email}` is replaced by a mailto link to the contact address.
   */
  timeout: string;
  /**
   * Any other failure.
   * `{email}` is replaced by a mailto link to the contact address.
   */
  failure: string;
  /** Shown under the form; `{link}` is replaced by the privacy-page anchor. */
  privacyNotice: string;
  privacyLinkLabel: string;
  /**
   * Shown inside `<noscript>` when the fetch-based form cannot run.
   * `{email}` is replaced by a mailto link to the contact address.
   */
  noscriptFallback: string;
}

export interface FooterStrings {
  dataProtection: string;
  facebook: string;
  instagram: string;
  /** Prefix for the build stamp, e.g. "Built". */
  built: string;
}

const navByLocale: Record<Locale, NavStrings> = {
  en: {
    contest: 'The beOI Contest',
    internationalContests: 'National Team',
    faq: 'FAQ',
    about: 'About Us',
    lab: 'beOI Lab',
    labAria: 'beOI Lab (opens in a new tab)',
    changeLanguage: 'Change language',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
  },
  fr: {
    contest: 'Le concours beOI',
    internationalContests: 'Équipe nationale',
    faq: 'FAQ',
    about: 'À propos',
    lab: 'beOI Lab',
    labAria: 'beOI Lab (s’ouvre dans un nouvel onglet)',
    changeLanguage: 'Changer de langue',
    openMenu: 'Ouvrir le menu',
    closeMenu: 'Fermer le menu',
  },
  nl: {
    contest: 'De beOI-wedstrijd',
    internationalContests: 'Nationaal team',
    faq: 'FAQ',
    about: 'Over ons',
    lab: 'beOI Lab',
    labAria: 'beOI Lab (opent in een nieuw tabblad)',
    changeLanguage: 'Taal wijzigen',
    openMenu: 'Menu openen',
    closeMenu: 'Menu sluiten',
  },
  de: {
    contest: 'Der beOI-Wettbewerb',
    internationalContests: 'Nationalmannschaft',
    faq: 'FAQ',
    about: 'Über uns',
    lab: 'beOI Lab',
    labAria: 'beOI Lab (öffnet in einem neuen Tab)',
    changeLanguage: 'Sprache ändern',
    openMenu: 'Menü öffnen',
    closeMenu: 'Menü schließen',
  },
};

const mailingListByLocale: Record<Locale, MailingListStrings> = {
  en: {
    sectionAria: 'Mailing list signup',
    heading: 'Get news about beOI by email',
    intro: 'One or two emails a year — mainly to let you know when registration opens.',
    emailLabel: 'Email address',
    emailPlaceholder: 'Email address',
    submit: 'Keep me informed',
    pending: 'Sending…',
    empty: 'Enter your email address.',
    invalid: "That doesn't look like an email address. Check it and try again.",
    already: "It looks like you're already subscribed.",
    success: "Thanks. You're on the list.",
    rateLimit: 'Too many attempts. Wait a moment, then try again.',
    offline: 'You seem to be offline. Check your connection and try again.',
    timeout: 'That took too long. Try again, or email {email}.',
    failure: "Couldn't add you to the list. If this persists, contact us ({email}).",
    privacyNotice:
      'By subscribing, you agree that we store your email to send olympiad updates. Subscription is immediate (no confirmation email). See our {link}.',
    privacyLinkLabel: 'data protection notice',
    noscriptFallback:
      'Subscribing requires JavaScript. You can also email {email} to join the mailing list.',
  },
  fr: {
    sectionAria: 'Inscription à la liste de diffusion',
    heading: 'Recevez des actualités sur beOI par e-mail',
    intro: 'Un ou deux e-mails par an — surtout pour vous prévenir de l’ouverture des inscriptions.',
    emailLabel: 'Adresse e-mail',
    emailPlaceholder: 'Adresse e-mail',
    submit: 'Tenez-moi informé',
    pending: 'Envoi en cours…',
    empty: 'Indiquez votre adresse e-mail.',
    invalid: 'Cette adresse e-mail ne semble pas valide. Vérifiez-la et réessayez.',
    already: 'Il semble que vous soyez déjà inscrit.',
    success: 'Merci. Vous êtes sur la liste.',
    rateLimit: 'Trop de tentatives. Patientez un instant, puis réessayez.',
    offline: 'Vous semblez hors ligne. Vérifiez votre connexion, puis réessayez.',
    timeout: 'La demande a pris trop de temps. Réessayez, ou écrivez à {email}.',
    failure:
      'Impossible de vous ajouter à la liste. Si le problème persiste, contactez-nous ({email}).',
    privacyNotice:
      'En vous inscrivant, vous acceptez que nous conservions votre e-mail pour vous envoyer des informations sur l’olympiade. L’inscription est immédiate (pas d’e-mail de confirmation). Voir notre {link}.',
    privacyLinkLabel: 'notice de protection des données',
    noscriptFallback:
      'L’inscription nécessite JavaScript. Vous pouvez aussi écrire à {email} pour rejoindre la liste de diffusion.',
  },
  nl: {
    sectionAria: 'Aanmelding mailinglijst',
    heading: 'Ontvang nieuws over beOI per e-mail',
    intro: 'Eén of twee e-mails per jaar — vooral om je te laten weten wanneer de inschrijvingen openen.',
    emailLabel: 'E-mailadres',
    emailPlaceholder: 'E-mailadres',
    submit: 'Houd mij op de hoogte',
    pending: 'Bezig met versturen…',
    empty: 'Geef je e-mailadres op.',
    invalid: 'Dit lijkt geen geldig e-mailadres. Controleer het en probeer opnieuw.',
    already: 'Het lijkt erop dat je al bent ingeschreven.',
    success: 'Bedankt. Je staat op de lijst.',
    rateLimit: 'Te veel pogingen. Wacht even en probeer het opnieuw.',
    offline: 'Je lijkt offline te zijn. Controleer je verbinding en probeer opnieuw.',
    timeout: 'Het duurde te lang. Probeer opnieuw, of mail naar {email}.',
    failure:
      'We konden je niet aan de lijst toevoegen. Als dit aanhoudt, neem contact op ({email}).',
    privacyNotice:
      'Door je in te schrijven ga je akkoord dat we je e-mail bewaren om olympiade-updates te sturen. Inschrijving is onmiddellijk (geen bevestigingsmail). Zie onze {link}.',
    privacyLinkLabel: 'databeschermingsverklaring',
    noscriptFallback:
      'Inschrijven vereist JavaScript. Je kunt ook mailen naar {email} om je aan te melden voor de mailinglijst.',
  },
  de: {
    sectionAria: 'Anmeldung zur Mailingliste',
    heading: 'Erhalte Neuigkeiten über beOI per E-Mail',
    intro: 'Ein oder zwei E-Mails pro Jahr — vor allem, um dich zu informieren, wenn die Anmeldung öffnet.',
    emailLabel: 'E-Mail-Adresse',
    emailPlaceholder: 'E-Mail-Adresse',
    submit: 'Halte mich auf dem Laufenden',
    pending: 'Wird gesendet…',
    empty: 'Gib deine E-Mail-Adresse ein.',
    invalid: 'Das sieht nicht wie eine E-Mail-Adresse aus. Prüfe sie und versuche es erneut.',
    already: 'Es sieht so aus, als wärst du bereits angemeldet.',
    success: 'Danke. Du stehst auf der Liste.',
    rateLimit: 'Zu viele Versuche. Warte kurz und versuche es erneut.',
    offline: 'Du scheinst offline zu sein. Prüfe deine Verbindung und versuche es erneut.',
    timeout: 'Das hat zu lange gedauert. Versuche es erneut oder schreib an {email}.',
    failure:
      'Wir konnten dich nicht zur Liste hinzufügen. Wenn das anhält, kontaktiere uns ({email}).',
    privacyNotice:
      'Mit der Anmeldung stimmst du zu, dass wir deine E-Mail speichern, um Olympiade-Updates zu senden. Die Anmeldung ist sofort (keine Bestätigungs-E-Mail). Siehe unsere {link}.',
    privacyLinkLabel: 'Datenschutzerklärung',
    noscriptFallback:
      'Die Anmeldung erfordert JavaScript. Du kannst auch an {email} schreiben, um dich für die Mailingliste anzumelden.',
  },
};

const footerByLocale: Record<Locale, FooterStrings> = {
  en: {
    dataProtection: 'Data protection',
    facebook: 'beOI on Facebook',
    instagram: 'beOI on Instagram',
    built: 'Built',
  },
  fr: {
    dataProtection: 'Protection des données',
    facebook: 'beOI sur Facebook',
    instagram: 'beOI sur Instagram',
    built: 'Généré',
  },
  nl: {
    dataProtection: 'Databescherming',
    facebook: 'beOI op Facebook',
    instagram: 'beOI op Instagram',
    built: 'Gebouwd',
  },
  de: {
    dataProtection: 'Datenschutz',
    facebook: 'beOI auf Facebook',
    instagram: 'beOI auf Instagram',
    built: 'Erstellt',
  },
};

const skipToContentByLocale: Record<Locale, string> = {
  en: 'Skip to content',
  fr: 'Aller au contenu',
  nl: 'Ga naar de inhoud',
  de: 'Zum Inhalt springen',
};

export function skipToContentLabel(lang: string | undefined): string {
  return skipToContentByLocale[resolveLocale(lang)];
}

export function navStrings(lang: string | undefined): NavStrings {
  return navByLocale[resolveLocale(lang)];
}

/** Native language names for the nav language picker (same in every locale). */
export const languagePickerLabels: Record<Locale, string> = {
  fr: 'Français',
  nl: 'Nederlands',
  en: 'English',
  de: 'Deutsch',
};

export interface LanguageChooserStrings {
  /** Official full name of beOI in this language. */
  name: string;
  cta: string;
}

/** Copy for the root `/` language chooser (one entry per locale). */
export const languageChooserByLocale: Record<Locale, LanguageChooserStrings> = {
  nl: {
    name: 'Belgische Informatica-olympiade',
    cta: 'Ga verder',
  },
  fr: {
    name: "Olympiade belge d'Informatique",
    cta: 'Continuer',
  },
  de: {
    name: 'Belgische Informatik-Olympiade',
    cta: 'Weiter',
  },
  en: {
    name: 'Belgian Olympiad in Informatics',
    cta: 'Continue',
  },
};

export function mailingListStrings(lang: string | undefined): MailingListStrings {
  return mailingListByLocale[resolveLocale(lang)];
}

export function footerStrings(lang: string | undefined): FooterStrings {
  return footerByLocale[resolveLocale(lang)];
}

export interface StepSectionStrings {
  showMore: string;
  hideDetails: string;
  /** "Results & stats" button, shown only when results are published. */
  showResults: string;
  hideResults: string;
}

const stepSectionByLocale: Record<Locale, StepSectionStrings> = {
  en: {
    showMore: 'Show more details',
    hideDetails: 'Hide details',
    showResults: 'Results & stats',
    hideResults: 'Hide results',
  },
  fr: {
    showMore: 'Plus de détails',
    hideDetails: 'Masquer les détails',
    showResults: 'Résultats et stats',
    hideResults: 'Masquer les résultats',
  },
  nl: {
    showMore: 'Meer details',
    hideDetails: 'Details verbergen',
    showResults: 'Resultaten en stats',
    hideResults: 'Resultaten verbergen',
  },
  de: {
    showMore: 'Mehr Details',
    hideDetails: 'Details ausblenden',
    showResults: 'Ergebnisse & Statistiken',
    hideResults: 'Ergebnisse ausblenden',
  },
};

export function stepSectionStrings(lang: string | undefined): StepSectionStrings {
  return stepSectionByLocale[resolveLocale(lang)];
}

export interface ContestRegistrationStrings {
  /** Accessible name for the homepage registration section. */
  sectionAria: string;
  /** `{edition}` is replaced with the edition label from the registration-window module. */
  openLabel: string;
  openSupport: string;
  /** `{endDate}` is replaced with the localized end date from the registration-window module. */
  closedStatement: string;
}

const contestRegistrationByLocale: Record<Locale, ContestRegistrationStrings> = {
  en: {
    sectionAria: 'Contest registration',
    openLabel: 'Take part in beOI {edition}',
    openSupport: 'Brain Teaser and Qualification Rounds — school or home.',
    closedStatement: 'Registration is closed. The Qualification Rounds ended on {endDate}.',
  },
  fr: {
    sectionAria: 'Inscription au concours',
    openLabel: 'Participer à la beOI {edition}',
    openSupport: 'Épreuve logique et Qualifications — à l’école ou à domicile.',
    closedStatement: 'Les inscriptions sont closes. Les Qualifications se sont terminées le {endDate}.',
  },
  nl: {
    sectionAria: 'Inschrijving voor de wedstrijd',
    openLabel: 'Deelnemen aan beOI {edition}',
    openSupport: 'Hersenkraker en Kwalificatierondes — op school of thuis.',
    closedStatement: 'De inschrijvingen zijn gesloten. De Kwalificatierondes eindigden op {endDate}.',
  },
  de: {
    sectionAria: 'Wettbewerbsanmeldung',
    openLabel: 'An der beOI {edition} teilnehmen',
    openSupport: 'Denksport-Runde und Qualifikationsrunden — Schule oder Zuhause.',
    closedStatement:
      'Die Anmeldung ist geschlossen. Die Qualifikationsrunden endeten am {endDate}.',
  },
};

export function contestRegistrationStrings(lang: string | undefined): ContestRegistrationStrings {
  return contestRegistrationByLocale[resolveLocale(lang)];
}

export interface ResultsStrings {
  title: string;
  /** Who counts as a participant. */
  participantDefinition: string;
  /** `{count}` is replaced with the formatted number. */
  totalParticipants: string;
  perCategoryHeading: string;
  perLanguageHeading: string;
  categoryNames: Record<'primary' | 'cadet' | 'junior' | 'senior', string>;
  languageNames: Record<'fr' | 'nl' | 'de' | 'en', string>;
  tabsAria: string;
  chartHeading: string;
  /** Explains the chart and the score field. */
  explanation: string;
  /** `{category}`, `{count}` are replaced. */
  chartAria: string;
  xAxis: string;
  yAxis: string;
  scoreLabel: string;
  /** `{max}` is replaced with the maximum score. */
  scoreOutOfRange: string;
  scoreInvalid: string;
  /** `{rank}` (ordinal), `{total}`, `{category}`, `{percent}`. */
  rankSentence: string;
  /** `{from}`, `{to}` (ordinals), `{total}`, `{category}`, `{percent}`. */
  tieSentence: string;
  rankDisclaimer: string;
  tasksHeading: string;
  tasksNote: string;
  loading: string;
  error: string;
  /** Opens beOI Lab in a new tab; appended to the task link's accessible name. */
  labLinkSuffix: string;
  privacyNote: string;
}

const resultsByLocale: Record<Locale, ResultsStrings> = {
  en: {
    title: 'Results & stats',
    participantDefinition: 'A participant is anyone who submitted at least one answer.',
    totalParticipants: '{count} participants',
    perCategoryHeading: 'By category',
    perLanguageHeading: 'By contest language',
    categoryNames: { primary: 'Primary', cadet: 'Cadet', junior: 'Junior', senior: 'Senior' },
    languageNames: { fr: 'French', nl: 'Dutch', de: 'German', en: 'English' },
    tabsAria: 'Category',
    chartHeading: 'How star totals were spread',
    explanation:
      'Each column is one participant, from the most stars to the fewest. Read the number of stars on the vertical axis and the position on the horizontal axis. Type your own number of stars to see where it falls.',
    chartAria: 'Sorted star totals of the {count} participants in {category}',
    xAxis: 'Participant position',
    yAxis: 'Stars',
    scoreLabel: 'Your number of stars',
    scoreOutOfRange: 'Enter a number of stars between 0 and {max}.',
    scoreInvalid: 'Enter a number, for example 27 or 27.5.',
    rankSentence: 'Around {rank} out of {total} in {category} (top {percent}%).',
    tieSentence: 'Tied {from}–{to} out of {total} in {category} (top {percent}%).',
    rankDisclaimer: 'This is only an indication: the Brain Teaser Round never decides who advances.',
    tasksHeading: 'Average stars per task',
    tasksNote: 'Shown as a percentage of each task\'s maximum number of stars, in task order.',
    loading: 'Loading results…',
    error: 'The results could not be loaded. Please reload the page and try again.',
    labLinkSuffix: '(opens beOI Lab)',
    privacyNote: 'Anonymous aggregate statistics only: no names, schools or individual records.',
  },
  fr: {
    title: 'Résultats et stats',
    participantDefinition: 'Est considéré comme participant toute personne ayant soumis au moins une réponse.',
    totalParticipants: '{count} participants',
    perCategoryHeading: 'Par catégorie',
    perLanguageHeading: 'Par langue du concours',
    categoryNames: { primary: 'Primaire', cadet: 'Cadet', junior: 'Junior', senior: 'Senior' },
    languageNames: { fr: 'Français', nl: 'Néerlandais', de: 'Allemand', en: 'Anglais' },
    tabsAria: 'Catégorie',
    chartHeading: 'Répartition des totaux d\'étoiles',
    explanation:
      'Chaque colonne représente un participant, du plus grand nombre d\'étoiles au plus petit. Lis le nombre d\'étoiles sur l\'axe vertical et la position sur l\'axe horizontal. Encode ton propre nombre d\'étoiles pour voir où il se situe.',
    chartAria: 'Totaux d\'étoiles triés des {count} participants en {category}',
    xAxis: 'Position du participant',
    yAxis: 'Étoiles',
    scoreLabel: 'Ton nombre d\'étoiles',
    scoreOutOfRange: 'Encode un nombre d\'étoiles compris entre 0 et {max}.',
    scoreInvalid: 'Encode un nombre, par exemple 27 ou 27,5.',
    rankSentence: 'Environ {rank} sur {total} en {category} (top {percent} %).',
    tieSentence: 'Ex æquo {from}–{to} sur {total} en {category} (top {percent} %).',
    rankDisclaimer: 'Ce n\'est qu\'une indication : l\'Épreuve logique ne décide jamais qui passe à l\'étape suivante.',
    tasksHeading: 'Nombre moyen d\'étoiles par tâche',
    tasksNote: 'Exprimé en pourcentage du nombre maximum d\'étoiles de chaque tâche, dans l\'ordre des tâches.',
    loading: 'Chargement des résultats…',
    error: 'Les résultats n\'ont pas pu être chargés. Recharge la page et réessaie.',
    labLinkSuffix: '(ouvre beOI Lab)',
    privacyNote: 'Statistiques agrégées anonymes uniquement : aucun nom, aucune école, aucune donnée individuelle.',
  },
  nl: {
    title: 'Resultaten en stats',
    participantDefinition: 'Een deelnemer is iedereen die minstens één antwoord heeft ingediend.',
    totalParticipants: '{count} deelnemers',
    perCategoryHeading: 'Per categorie',
    perLanguageHeading: 'Per wedstrijdtaal',
    categoryNames: { primary: 'Lager', cadet: 'Belofte', junior: 'Junior', senior: 'Senior' },
    languageNames: { fr: 'Frans', nl: 'Nederlands', de: 'Duits', en: 'Engels' },
    tabsAria: 'Categorie',
    chartHeading: 'Spreiding van het aantal sterren',
    explanation:
      'Elke kolom is één deelnemer, van het meeste naar het minste aantal sterren. Lees het aantal sterren af op de verticale as en de positie op de horizontale as. Vul je eigen aantal sterren in om te zien waar dat valt.',
    chartAria: 'Gesorteerd aantal sterren van de {count} deelnemers in {category}',
    xAxis: 'Positie van de deelnemer',
    yAxis: 'Sterren',
    scoreLabel: 'Jouw aantal sterren',
    scoreOutOfRange: 'Geef een aantal sterren in tussen 0 en {max}.',
    scoreInvalid: 'Geef een getal in, bijvoorbeeld 27 of 27,5.',
    rankSentence: 'Ongeveer {rank} van {total} in {category} (top {percent}%).',
    tieSentence: 'Gedeeld {from}–{to} van {total} in {category} (top {percent}%).',
    rankDisclaimer: 'Dit is slechts een indicatie: de Hersenkraker bepaalt nooit wie doorgaat.',
    tasksHeading: 'Gemiddeld aantal sterren per opdracht',
    tasksNote: 'Weergegeven als percentage van het maximumaantal sterren van elke opdracht, in volgorde van de opdrachten.',
    loading: 'Resultaten laden…',
    error: 'De resultaten konden niet geladen worden. Laad de pagina opnieuw en probeer nog eens.',
    labLinkSuffix: '(opent beOI Lab)',
    privacyNote: 'Enkel anonieme, geaggregeerde statistieken: geen namen, scholen of individuele gegevens.',
  },
  de: {
    title: 'Ergebnisse & Statistiken',
    participantDefinition: 'Als Teilnehmende zählen alle, die mindestens eine Antwort abgegeben haben.',
    totalParticipants: '{count} Teilnehmende',
    perCategoryHeading: 'Nach Kategorie',
    perLanguageHeading: 'Nach Wettbewerbssprache',
    categoryNames: { primary: 'Primary', cadet: 'Cadet', junior: 'Junior', senior: 'Senior' },
    languageNames: { fr: 'Französisch', nl: 'Niederländisch', de: 'Deutsch', en: 'Englisch' },
    tabsAria: 'Kategorie',
    chartHeading: 'Verteilung der Sternezahlen',
    explanation:
      'Jede Säule steht für eine teilnehmende Person, von der höchsten zur niedrigsten Sternezahl. Lies die Anzahl der Sterne auf der senkrechten Achse und die Position auf der waagrechten Achse ab. Gib deine eigene Sternezahl ein, um zu sehen, wo sie liegt.',
    chartAria: 'Sortierte Sternezahlen der {count} Teilnehmenden in {category}',
    xAxis: 'Position der Teilnehmenden',
    yAxis: 'Sterne',
    scoreLabel: 'Deine Sternezahl',
    scoreOutOfRange: 'Gib eine Sternezahl zwischen 0 und {max} ein.',
    scoreInvalid: 'Gib eine Zahl ein, zum Beispiel 27 oder 27,5.',
    rankSentence: 'Etwa {rank} von {total} in {category} (Top {percent} %).',
    tieSentence: 'Geteilt {from}–{to} von {total} in {category} (Top {percent} %).',
    rankDisclaimer: 'Das ist nur ein Anhaltspunkt: Die Denksport-Runde entscheidet nie, wer weiterkommt.',
    tasksHeading: 'Durchschnittliche Sternezahl pro Aufgabe',
    tasksNote: 'Angegeben als Prozentsatz der maximalen Sternezahl jeder Aufgabe, in Reihenfolge der Aufgaben.',
    loading: 'Ergebnisse werden geladen…',
    error: 'Die Ergebnisse konnten nicht geladen werden. Lade die Seite neu und versuche es erneut.',
    labLinkSuffix: '(öffnet beOI Lab)',
    privacyNote: 'Nur anonyme, zusammengefasste Statistiken: keine Namen, Schulen oder Einzeldaten.',
  },
};

export function resultsStrings(lang: string | undefined): ResultsStrings {
  return resultsByLocale[resolveLocale(lang)];
}
