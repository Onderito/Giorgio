"use client";

/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from "react";
import { useSmoothScroll } from "../animations/useSmoothScroll";
import { useWorksAnimation } from "../animations/useWorksAnimation";
import { SCROLL_PER_PHOTO, SWIPE_LOOPS, WORKS } from "./config";

/** Même tracé pour les quatre coins, simplement tourné. */
const CORNERS = [
  "-left-[7px] -top-[9px] rotate-180",
  "-right-[8px] -top-[9px] -rotate-90",
  "-left-[7px] -bottom-[9px] rotate-90",
  "-right-[8px] -bottom-[9px]",
];

const pad = (value: number) => String(value).padStart(2, "0");

function Line({ children }: { children: string }) {
  return (
    <span className="block overflow-hidden">
      <span data-caption className="block">
        {children}
      </span>
    </span>
  );
}

export default function Works() {
  const { rootRef, swipeRef, active, goTo } = useWorksAnimation(WORKS.length);
  const scrollToSection = useSmoothScroll();
  const work = WORKS[active];

  return (
    <section
      ref={rootRef}
      id="works"
      data-own-scroll
      aria-label="Shot by Gio"
      className="relative h-lvh bg-[#1c1c1c] md:h-(--works-height) font-mono uppercase text-[#e1e1e1]"
      // Sur ordinateur, la section est longue : son scroll fait avancer les photos.
      style={
        {
          "--works-height": `calc(100dvh + ${(WORKS.length - 1) * SCROLL_PER_PHOTO}vh)`,
        } as CSSProperties
      }
    >
      {/* La scène reste à l'écran pendant que la section défile. Sur mobile, elle suit
          la hauteur visible : la photo reste centrée quand la barre du navigateur se replie. */}
      <div className="sticky top-0 flex h-dvh items-center justify-center overflow-hidden">
        <a
          href="#top"
          onClick={scrollToSection}
          className="max-md:hidden absolute top-[56px] z-10 text-[13px] leading-[16px] tracking-[-0.02em] md:top-[22px]"
        >
          Back to start
        </a>

        <div
          data-stage
          className="relative aspect-[602/536] md:-top-[12px] w-[min(78vw,61.3dvh)] md:w-[min(39.8vw,61.3dvh)]"
        >
          <ul>
            {WORKS.map(({ src, title }, i) => (
              <li
                key={i}
                data-work
                className="invisible absolute inset-0 overflow-hidden rounded-[4px]"
              >
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={title}
                  onClick={() => goTo(i)}
                  className="block size-full cursor-pointer"
                >
                  <img
                    data-work-image
                    src={src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover"
                  />
                </button>
                {/* Voiles des photos de gauche et de droite : plus sombres vers le bord de l'écran. */}
                <span
                  data-veil="left"
                  className="pointer-events-none absolute inset-0 bg-linear-to-r from-[#1c1c1c]/75 to-[#1c1c1c]/55 opacity-0"
                />
                <span
                  data-veil="right"
                  className="pointer-events-none absolute inset-0 bg-linear-to-l from-[#1c1c1c]/80 to-[#1c1c1c]/60 opacity-0"
                />
              </li>
            ))}
          </ul>

          {CORNERS.map((position) => (
            <img
              key={position}
              src="/works/corner.svg"
              alt=""
              className={`pointer-events-none absolute ${position}`}
            />
          ))}

          <div className="absolute left-1/2 top-[calc(100%+16px)] flex w-[max(58.5%,240px)] -translate-x-1/2 flex-col gap-1 text-[14px] leading-[18px] tracking-[-0.02em]">
            <div className="flex justify-between font-light text-[#959595]">
              <Line>{`${pad(active + 1)}/${pad(WORKS.length)}`}</Line>
              <Line>{work.year}</Line>
            </div>
            <div className="flex justify-between">
              <Line>{work.title}</Line>
              <Line>{work.category}</Line>
            </div>
          </div>
        </div>

        {/* Mobile : bande invisible à glisser sur le côté, sans fin, une case par photo.
            Toucher un bord amène la photo voisine. */}
        <div
          ref={swipeRef}
          data-swipe
          className="absolute inset-0 z-10 snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] md:hidden"
        >
          <div className="flex h-full w-max px-[15vw]">
            {Array.from({ length: WORKS.length * SWIPE_LOOPS }, (_, i) => (
              <div
                key={i}
                data-cell
                onClick={() => goTo(i % WORKS.length)}
                className="h-full w-[70vw] snap-center"
              />
            ))}
          </div>
        </div>

        <a
          href="#services"
          onClick={scrollToSection}
          className="max-md:hidden absolute bottom-[12px] text-[13px] leading-[16px] tracking-[-0.02em]"
        >
          Skip to services
        </a>
      </div>
    </section>
  );
}
