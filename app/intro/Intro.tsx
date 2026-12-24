"use client";

/* eslint-disable @next/next/no-img-element */
import { useIntroAnimation } from "../animations/useIntroAnimation";
import { useSmoothScroll } from "../animations/useSmoothScroll";
import Contact from "../contact/Contact";
import Menu from "../menu/Menu";
import { NAME } from "./config";
import SoundToggle from "./SoundToggle";

const NAV = [
  { label: "Shot by Gio", href: "#works" },
  { label: "Services", href: "#services" },
];

function Word({ side, text }: { side: "left" | "right"; text: string }) {
  return (
    <span aria-hidden className="block translate-y-[0.25em]">
      {/* Chaque lettre part sous le masque, puis remonte. */}
      <span data-word={side} className="flex overflow-hidden py-[0.05em]">
        {[...text].map((letter, i) => (
          <span key={i} data-letter className="invisible inline-block">
            {letter}
          </span>
        ))}
      </span>
    </span>
  );
}

type IntroProps = { images: string[]; portrait: string };

export default function Intro({ images, portrait }: IntroProps) {
  // Le portrait est toujours la dernière image.
  const slides = [...images, portrait];
  const { rootRef, blocked, start } = useIntroAnimation(slides);
  const scrollToSection = useSmoothScroll();

  return (
    <section
      ref={rootRef}
      // svh : la hauteur ne change pas quand la barre du navigateur mobile se replie.
      className="relative h-svh overflow-hidden bg-[#1c1c1c] font-mono uppercase text-[#e1e1e1]"
    >
      {/* Fixe : la navbar reste visible sur les sections suivantes. */}
      <header data-site-nav className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between p-5">
        <a
          href="#top"
          onClick={scrollToSection}
          data-from-top
          className="pointer-events-auto invisible text-[14px]"
        >
          MadebyGio
        </a>
        <Menu links={NAV} />
        <nav className="flex gap-4 text-[13px] max-md:hidden">
          <SoundToggle className="pointer-events-auto invisible" />
          {NAV.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              onClick={scrollToSection}
              data-from-top
              className="pointer-events-auto invisible"
            >
              {label}
            </a>
          ))}
        </nav>
      </header>

      <h1
        aria-label={NAME.left + NAME.right}
        className="flex h-full items-center justify-center text-[clamp(40px,5.3vw,80px)] leading-[1.3] tracking-[-0.04em] [--gap:16px] [--w:round(clamp(120px,14.55vw,220px),2px)]"
      >
        <Word side="left" text={NAME.left} />

        <span
          data-frame
          className="invisible mx-[var(--gap)] block h-[round(calc(var(--w)*295/220),2px)] w-[var(--w)] shrink-0 overflow-hidden rounded-[4px]"
        >
          <span data-media className="relative block size-full">
            {slides.map((src) => (
              <img
                key={src}
                data-slide
                src={src}
                alt=""
                // 1 px de plus que le cadre, sur fond noir : aucune image précédente ne dépasse au bord.
                className="invisible absolute -left-px -top-px h-[calc(100%+2px)] w-[calc(100%+2px)] max-w-none bg-black object-cover"
              />
            ))}
          </span>
        </span>

        <Word side="right" text={NAME.right} />
      </h1>

      <footer className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-[13px]">
        <p data-from-bottom className="invisible">
          Photographer
          <br />
          from Mougins
        </p>
        <Contact />
      </footer>

      {blocked && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => start(true)}
            className="cursor-pointer rounded-[4px] border border-[#e1e1e1]/40 px-8 py-3 text-[13px] uppercase transition-colors hover:bg-[#e1e1e1] hover:text-[#212024]"
          >
            Entrer
          </button>
          <button
            type="button"
            onClick={() => start(false)}
            className="cursor-pointer text-[11px] uppercase text-[#e1e1e1]/50 underline underline-offset-4"
          >
            Sans le son
          </button>
        </div>
      )}
    </section>
  );
}
