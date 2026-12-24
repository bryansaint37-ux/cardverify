export type CardFormat = {
  /** Longueur minimale attendue, après normalisation. */
  minLength: number;
  /** Longueur maximale attendue, après normalisation. */
  maxLength: number;
  /** Motif de caractères accepté — testé après normalisation. */
  pattern: RegExp;
  /** Retire les séparateurs tolérés à la saisie (espaces, tirets) avant validation. */
  normalize: (raw: string) => string;
};

/** Normalise en retirant espaces et tirets, puis met en majuscules. */
const normalizeAlphaNum = (raw: string) => raw.trim().replace(/[\s-]/g, "").toUpperCase();

/** Normalise en retirant espaces et tirets (chiffres uniquement). */
const normalizeDigits = (raw: string) => raw.trim().replace(/[\s-]/g, "");

/**
 * Transcash — 14 chiffres (format fictif inspiré du format réel).
 * Exemple : 12345678901234
 */
const transcash: CardFormat = {
  minLength: 14,
  maxLength: 14,
  pattern: /^\d{14}$/,
  normalize: normalizeDigits,
};

/**
 * PCS — 16 chiffres (format fictif).
 * Exemple : 1234567890123456
 */
const pcs: CardFormat = {
  minLength: 16,
  maxLength: 16,
  pattern: /^\d{16}$/,
  normalize: normalizeDigits,
};

/**
 * Paysafecard — 16 chiffres (format fictif).
 * Exemple : 1234567890123456
 */
const paysafecard: CardFormat = {
  minLength: 16,
  maxLength: 16,
  pattern: /^\d{16}$/,
  normalize: normalizeDigits,
};

/**
 * Neosurf — 10 caractères alphanumériques (format fictif).
 * Exemple : AB12CD34EF
 */
const neosurf: CardFormat = {
  minLength: 10,
  maxLength: 10,
  pattern: /^[A-Z0-9]{10}$/,
  normalize: normalizeAlphaNum,
};

/**
 * Steam — 15 caractères alphanumériques en 3 groupes de 5 (format fictif).
 * Exemple : ABCDE-12345-FGHIJ
 */
const steam: CardFormat = {
  minLength: 15,
  maxLength: 15,
  pattern: /^[A-Z0-9]{15}$/,
  normalize: normalizeAlphaNum,
};

/**
 * Apple Gift Card — 16 caractères alphanumériques (format fictif).
 * Exemple : ABCD1234EFGH5678
 */
const apple: CardFormat = {
  minLength: 16,
  maxLength: 16,
  pattern: /^[A-Z0-9]{16}$/,
  normalize: normalizeAlphaNum,
};

/**
 * Amazon Gift Card — 14 caractères alphanumériques (format fictif).
 * Exemple : ABCD-1234-EFGH-56
 */
const amazon: CardFormat = {
  minLength: 14,
  maxLength: 14,
  pattern: /^[A-Z0-9]{14}$/,
  normalize: normalizeAlphaNum,
};

/**
 * Configuration centralisée des formats de démonstration, par type de carte.
 * Purement fictif et simplifié — ne provient d'aucune spécification
 * officielle. Le texte affiché (indice, exemple) vit dans les fichiers de
 * traduction (`cardFormats.<type>.hint` / `.example`), pas ici : seule la
 * structure de validation est centralisée dans ce fichier.
 */
export const CARD_FORMATS: Record<string, CardFormat> = {
  transcash,
  pcs,
  paysafecard,
  neosurf,
  steam,
  apple,
  amazon,
};

/** Repli utilisé si un identifiant de type inconnu est rencontré. */
export const DEFAULT_CARD_FORMAT: CardFormat = transcash;

export function getCardFormat(type: string): CardFormat {
  return CARD_FORMATS[type] ?? DEFAULT_CARD_FORMAT;
}
