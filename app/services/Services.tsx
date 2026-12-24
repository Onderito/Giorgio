"use client";

/* eslint-disable @next/next/no-img-element */
import { useServicesAnimation } from "../animations/useServicesAnimation";
import { HINT, INSTAGRAM_URL, SERVICES } from "./config";

const BOOK_LABELS = [
  "Book via Instagram",
  ...SERVICES.map(({ name }) => `Book ${name.join("")}`),
];

/** À la souris, la ligne est un raccourci. Au doigt, elle s'ouvre et on réserve avec le bouton. */
function bookWithMouse() {
  if (window.matchMedia("(hover: hover)").matches) {
    window.open(INSTAGRAM_URL, "_blank", "noopener,noreferrer");
  }
}

export default function Services() {
  const { rootRef, active, chosen, label, open, close } = useServicesAnimation();

  return (
    <section
      ref={rootRef}
      id="services"
      aria-label="Services"
      className="relative grid min-h-svh grid-rows-[auto_1fr_auto] bg-[#1c1c1c] px-5 pb-[2svh] pt-[10svh] md:min-h-dvh md:grid-rows-[1fr_auto_1fr] md:py-0 text-[#e1e1e1]"
    >
      <ul
        onMouseLeave={close}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) close();
        }}
        className="row-start-2 flex flex-col font-mono max-md:border-t max-md:border-[#3a3a3a] md:block text-[18px] leading-[31px] max-[359px]:text-[15px] md:-mt-[22px] md:text-[24px]"
      >
        {SERVICES.map(({ name: [start, end], price, image }, i) => (
          <li key={start + end} className="flex-1 shadow-[inset_0_-1px_0_#3a3a3a]">
            <button
              type="button"
              data-service
              aria-label={`${start}${end}, ${price}`}
              aria-pressed={i === active}
              onMouseEnter={() => open(i)}
              onFocus={() => open(i)}
              onClick={() => {
                open(i);
                bookWithMouse();
              }}
              // Comme sur la maquette : les trois formules sont plus espacées.
              className={`flex h-full w-full cursor-pointer items-center justify-between text-left ${
                i < 3 ? "py-2.5 md:py-[22px]" : "py-2.5 md:py-[30px]"
              }`}
            >
              <span className="relative flex whitespace-pre uppercase">
                {start}
                <span className="relative block">
                  <span
                    data-service-frame
                    className="invisible absolute left-[5px] top-1/2 -mt-[22px] block h-[45px] w-[80px] overflow-hidden md:-mt-[34px] md:h-[68px] md:w-[120px]"
                  >
                    <span
                      data-service-reveal
                      className="block size-full overflow-hidden will-change-transform"
                    >
                      <img
                        data-service-image
                        src={image}
                        alt=""
                        loading="lazy"
                        className="size-full object-cover will-change-transform"
                      />
                    </span>
                  </span>
                  <span data-service-end className="block">
                    {end}
                  </span>
                </span>
              </span>
              <span>{price}</span>
            </button>
          </li>
        ))}
      </ul>

      {/* Sur mobile : texte sous le menu, bouton en bas, et la liste remplit le reste.
          32 px de chaque côté de la liste. */}
      <div className="contents md:row-start-3 md:flex md:items-end md:justify-between md:gap-5 md:pb-[15px] md:pt-10">
        <p
          data-service-text
          aria-live="polite"
          // Hauteur fixe sur mobile : le bouton ne bouge pas quand le texte change.
          className="row-start-1 mb-8 min-h-[63px] w-full max-w-[323px] content-center justify-self-center text-balance text-center font-sans text-[16px] leading-[21px] tracking-[-0.02em] text-white md:mb-0 md:min-h-0 md:text-left md:text-wrap"
        >
          {chosen === null ? (
            <>
              <span className="md:hidden">{HINT}</span>
              <span className="max-md:hidden">{SERVICES[0].description}</span>
            </>
          ) : (
            SERVICES[chosen].description
          )}
        </p>
        <a
          href={INSTAGRAM_URL}
          aria-label={BOOK_LABELS[label]}
          target="_blank"
          rel="noreferrer"
          className="row-start-3 mt-8 shrink-0 rounded-[4px] md:mt-0 border border-[#ebe9e9] bg-[#e1e1e1] p-[10px] font-mono text-[13px] uppercase leading-[17px] tracking-[-0.02em] text-[#212024]"
        >
          {/* Tous les textes sont superposés : le bouton garde la largeur du plus long. */}
          <span aria-hidden className="grid overflow-hidden text-center">
            {BOOK_LABELS.map((text, i) => (
              <span
                key={text}
                data-book-label
                className={`col-start-1 row-start-1 whitespace-nowrap ${i ? "invisible" : ""}`}
              >
                {text}
              </span>
            ))}
          </span>
        </a>
      </div>
    </section>
  );
}
