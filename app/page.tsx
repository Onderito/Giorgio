import { readdirSync } from "node:fs";
import path from "node:path";
import Footer from "./footer/Footer";
import Intro from "./intro/Intro";
import SmoothScroll from "./SmoothScroll";
import Services from "./services/Services";
import Works from "./works/Works";
import { PLACEHOLDER_IMAGES, PLACEHOLDER_PORTRAIT } from "./intro/config";

/**
 * Lit les photos de public/images :
 * - le fichier nommé « portrait » est la photo sur laquelle on s'arrête ;
 * - toutes les autres défilent avant, dans l'ordre de leur nom.
 */
function getPhotos() {
  let files: string[] = [];
  try {
    files = readdirSync(path.join(process.cwd(), "public/images"))
      .filter((file) => /\.(jpe?g|png|webp|avif)$/i.test(file))
      .sort((a, b) => a.localeCompare(b, "fr", { numeric: true }));
  } catch {
    // Pas encore de dossier : on garde les images provisoires.
  }

  const isPortrait = (file: string) => /^portrait\./i.test(file);
  const url = (file: string) => `/images/${encodeURIComponent(file)}`;
  const portrait = files.find(isPortrait);
  const others = files.filter((file) => !isPortrait(file)).map(url);

  return {
    images: others.length ? others : PLACEHOLDER_IMAGES,
    portrait: portrait ? url(portrait) : PLACEHOLDER_PORTRAIT,
  };
}

export default function Home() {
  return (
    <>
      <main id="top">
        <SmoothScroll />
        <Intro {...getPhotos()} />
        <Works />
        <Services />
      </main>
      <Footer />
    </>
  );
}
