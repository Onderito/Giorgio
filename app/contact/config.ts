import { INSTAGRAM_URL } from "../services/config";

// Adresse provisoire : à remplacer par celle de Giorgio.
export const EMAIL = "email@example.com";
export const PHONE = "+33 7 83 06 21 49";

/** Sons d'ouverture et de fermeture (le même à l'envers), générés par scripts/make-pop.py. */
export const POP = "/sound-effect/pop-synth.wav";
export const POP_REVERSE = "/sound-effect/pop-reverse-synth.wav";
export const POP_VOLUME = 0.25;

export const LINKS = [
  { label: "Insta", value: "@giorgiodls", href: INSTAGRAM_URL, external: true },
  { label: "Phone", value: PHONE, href: `tel:${PHONE.replaceAll(" ", "")}`, external: false },
];
