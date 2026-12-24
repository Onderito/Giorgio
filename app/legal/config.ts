import { EMAIL, PHONE } from "../contact/config";

/**
 * À compléter avec Giorgio avant la mise en ligne.
 * Une valeur vide s'affiche en surbrillance sur les pages : « [To complete: …] ».
 */
export const OWNER = {
  name: "", // nom et prénom complets
  status: "", // ex. "Sole trader (micro-entrepreneur)"
  siret: "",
  vat: "", // numéro de TVA, ou "VAT not applicable, article 293 B of the French Tax Code"
  address: "", // adresse professionnelle
  email: EMAIL.endsWith("@example.com") ? "" : EMAIL,
  phone: PHONE,
};

export const HOST = {
  name: "Vercel Inc.",
  address: "440 N Barranca Avenue #4133, Covina, CA 91723, United States",
  website: "https://vercel.com",
};

export const LAST_UPDATED = "24 December 2026";
