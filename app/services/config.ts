// Tout ce que tu voudras changer est ici.

export type Service = {
  /** Le nom est coupé en deux : la photo s'ouvre entre les deux parties. */
  name: [string, string];
  price: string;
  image: string;
  description: string;
};

/** Image provisoire, commune à tous les services. */
const IMAGE = "/services/photography.webp";

// Seul le texte de Photography vient de la maquette, les autres sont à valider.
export const SERVICES: Service[] = [
  {
    name: ["Photo", "graphy"],
    price: "€80",
    image: IMAGE,
    description:
      "The artist, the crowd, the light. I move through your event and capture the moments people will want to relive.",
  },
  {
    name: ["Photo", " & video"],
    price: "€120",
    image: IMAGE,
    description:
      "Stills for the memory, motion for the energy. One eye on your event, two ways to tell its story.",
  },
  {
    name: ["Multi", "-cam"],
    price: "€180",
    image: IMAGE,
    description:
      "Several angles, one story. The stage, the crowd and the details, filmed together so nothing is missed.",
  },
  {
    name: ["Essen", "tial"],
    price: "€130",
    image: IMAGE,
    description:
      "Everything you need, nothing more. A simple package to cover your event and keep its best moments.",
  },
  {
    name: ["Com", "fort"],
    price: "€160",
    image: IMAGE,
    description:
      "More room to breathe. A fuller package for events that deserve a closer look, from start to finish.",
  },
  {
    name: ["Premium", " multi-cam"],
    price: "€200",
    image: IMAGE,
    description:
      "The complete experience. Every angle, every highlight, for events made to be seen again and again.",
  },
];

/** Cran joué en arrivant sur un service : trois fois plus discret que la galerie (0.5). */
export const HOVER_VOLUME = 0.16;

/** Affiché sur mobile à la place de la description, tant qu'aucun service n'est touché. */
export const HINT = "Tap a service to see the details, then book on Instagram.";

/** Ouvre directement une conversation avec Giorgio (profil : instagram.com/giorgiodls). */
export const INSTAGRAM_URL = "https://ig.me/m/giorgiodls";
