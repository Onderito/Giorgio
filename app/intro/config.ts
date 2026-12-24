import type { Room } from "./room";

// Tout ce que tu voudras changer est ici.

/** Le prénom est coupé en deux : les images s'ouvrent entre les deux parties. */
export const NAME = { left: "GIOR", right: "GIO" };

/** Images provisoires, utilisées tant que public/images est vide. */
export const PLACEHOLDER_IMAGES = Array.from(
  { length: 18 },
  (_, i) => `/placeholders/${String(i + 1).padStart(2, "0")}.svg`,
);
export const PLACEHOLDER_PORTRAIT = "/placeholders/portrait.svg";

/** Rythme du défilement, avant le portrait. */
export const SEQUENCE = {
  /** Nombre minimum de changements (les photos tournent en boucle s'il en manque). */
  minChanges: 26,
  /** Nombre de derniers changements qui ralentissent jusqu'au portrait. */
  slowdown: 10,
  /** Durées en ms : départ, vitesse de croisière, dernière photo avant le portrait. */
  start: 170,
  fastest: 80,
  end: 480,
};

/**
 * Son joué à chaque image, dans l'intro et dans la galerie.
 * Pour comparer : de ?son=1 à ?son=4 dans l'URL.
 * `volume` met les sons au même niveau : 1 = volume d'origine, 0 = muet.
 */
export const CLICKS: Record<string, { url: string; volume: number }> = {
  "1": { url: "/sound-effect/denielcz-click-438131.mp3", volume: 1 },
  "2": { url: "/sound-effect/creatorshome-digital-click-357350.mp3", volume: 1 },
  "3": { url: "/sound-effect/sound-effect-1865.mp3", volume: 0.35 },
  // Cran synthétique, généré par scripts/make-tick.py.
  "4": { url: "/sound-effect/tick-synth.wav", volume: 0.35 },
};
export const DEFAULT_CLICK = "4";

/** Résonance de grande salle sur les crans, dans l'intro et la galerie. */
export const ROOM: Room = {
  level: 0.06,
  duration: 1.1,
  distance: 0.03,
  tone: 700,
};

/** Son de fin, sur le portrait. */
export const SHUTTER =
  "/sound-effect/sound-effect-3078.mp3";

/** Volume du son de fin : 1 = volume d'origine, 0 = muet. */
export const SHUTTER_VOLUME = 0.4;
