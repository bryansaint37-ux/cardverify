import { CARD_FORMATS } from "@/lib/card-formats";

export type VoucherFormatIssue =
  | { code: "empty" }
  | { code: "unknown-type"; type: string }
  | { code: "demo-format"; type: string };

export type VoucherFormatResult = {
  valid: boolean;
  /** Jeton synthétique normalisé pour la comparaison EDU-DEMO. */
  normalized: string;
  type: string;
  issues: VoucherFormatIssue[];
};

/**
 * Accepte uniquement un jeton de démonstration synthétique. Les codes de
 * coupon réels ne sont volontairement pas acceptés par cette maquette.
 *
 * Retourne des codes d'erreur structurés plutôt que du texte : le texte est
 * produit par `formatVoucherIssue`, à partir des traductions actives, côté
 * client comme côté serveur.
 */
export function validateVoucherFormat(type: string, rawCode: string): VoucherFormatResult {
  const format = CARD_FORMATS[type];

  if (!format) {
    return {
      valid: false,
      normalized: rawCode.trim(),
      type,
      issues: [{ code: "unknown-type", type }],
    };
  }

  const normalized = format.normalize(rawCode);

  if (!normalized) {
    return { valid: false, normalized, type, issues: [{ code: "empty" }] };
  }

  const valid = format.pattern.test(normalized);
  return {
    valid,
    normalized,
    type,
    issues: valid ? [] : [{ code: "demo-format", type }],
  };
}

/** Traducteur générique, compatible `useTranslations()` (client) et `getTranslations()` (serveur) sans espace de noms. */
type Translator = (key: string, values?: Record<string, string | number>) => string;

/** Construit le message lisible d'une erreur de format, dans la langue active. */
export function formatVoucherIssue(
  t: Translator,
  issue: VoucherFormatIssue,
): string {
  switch (issue.code) {
    case "empty":
      return t("voucherValidation.empty");
    case "unknown-type":
      return t("voucherValidation.unknownType", { type: issue.type });
    case "demo-format":
      return t("voucherValidation.charset", {
        hint: t(`cardFormats.${issue.type}.hint`),
      });
  }
}
