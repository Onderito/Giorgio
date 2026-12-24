// Tout ce que tu voudras changer est ici.

export type Work = { src: string; title: string; category: string; year: string };

/** Nombre de photos affichées tant que la vraie sélection n'est pas là (maquette : 40). */
const TOTAL = 40;

/**
 * Les photos de la galerie, dans l'ordre. Seule la première vient de la
 * maquette : remplace les suivantes par les vraies.
 */
export const WORKS: Work[] = [
  {
    src: "/works/dj-hard-techno.webp",
    title: "DJ hard techno",
    category: "Music",
    year: "2022",
  },
  ...Array.from({ length: TOTAL - 1 }, (_, i) => ({
    src: `/placeholders/${String((i % 18) + 1).padStart(2, "0")}.svg`,
    title: `Project ${String(i + 2).padStart(2, "0")}`,
    category: "Category",
    year: "2022",
  })),
];

/** Mobile : ce qui se passe quand le doigt lâche la photo. */
export const SWIPE = {
  /** Frein de l'élan : plus haut = la galerie s'arrête plus vite. */
  resistance: 2500,
  /** Temps pour se poser au centre, en secondes. */
  minDuration: 0.45,
  maxDuration: 1.1,
};

/** Distance de scroll pour passer d'une photo à la suivante, en % de l'écran. */
export const SCROLL_PER_PHOTO = 40;

/**
 * Douceur du scroll, en secondes : temps que mettent les photos à rattraper la
 * molette. 0.5 = réactif, 1 = fluide, 2 = très flottant.
 */
export const SMOOTHNESS = 0.8;

/** Forme de la glisse : "power2.out" = régulière, "expo.out" = vive puis très longue. */
export const SMOOTH_EASE = "expo.out";

/** Volume du son à chaque photo : plus discret que dans l'intro. */
export const WORKS_VOLUME = 0.5;
