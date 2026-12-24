"use client";

import { useSyncExternalStore } from "react";
import { useMorphCard } from "../animations/useMorphCard";
import { useSmoothScroll } from "../animations/useSmoothScroll";
import { isSoundOn, setSoundOn, subscribeToSound } from "../intro/sound";
import { ROW, RowContent, Shape, Surface } from "../morph/parts";

const LINE = "absolute left-1/2 top-1/2 -ml-2 -mt-px h-[1.5px] w-4 bg-[#212024]";

type MenuProps = { links: { label: string; href: string }[] };

/** Menu mobile : le bouton burger se transforme en card, comme le bouton Contact. */
export default function Menu({ links }: MenuProps) {
  const { rootRef, buttonRef, open, setOpen } = useMorphCard();
  const scrollToSection = useSmoothScroll();
  const soundOn = useSyncExternalStore(subscribeToSound, isSoundOn, () => false);

  return (
    <div
      ref={rootRef}
      data-from-top
      className="pointer-events-auto invisible relative isolate -my-2 text-[13px] tracking-[-0.02em] text-[#212024] md:hidden"
    >
      <Shape />

      <button
        ref={buttonRef}
        data-morph-button
        type="button"
        aria-label="Menu"
        aria-expanded={open}
        aria-controls="menu-card"
        onClick={() => setOpen(!open)}
        className="relative block h-8 w-10 cursor-pointer rounded-[4px] border border-[#ebe9e9] bg-[#e1e1e1] after:absolute after:-inset-2"
      >
        <span className={`${LINE} -translate-y-[3px]`} />
        <span className={`${LINE} translate-y-[3px]`} />
      </button>

      <nav
        id="menu-card"
        data-morph-card
        aria-label="Menu"
        className="invisible absolute right-0 top-0 w-[220px] overflow-hidden rounded-[6.4px] border border-transparent"
      >
        <Surface />
        <div className="relative flex h-[31px] items-center pl-3 uppercase">
          <span data-morph-item className="opacity-50">
            Menu
          </span>
          <span data-morph-item className="absolute inset-x-0 bottom-0 h-px bg-[#b1b1b1]/50" />
          {/* Posé exactement sur le bouton : ses barres prennent le relais. */}
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute -right-px -top-px h-8 w-10 cursor-pointer"
          >
            <span data-morph-line className={LINE} />
            <span data-morph-line className={LINE} />
          </button>
        </div>

        {links.map(({ label, href }) => (
          <div key={href} data-morph-item>
            <a
              href={href}
              onClick={(event) => {
                scrollToSection(event);
                setOpen(false);
              }}
              className={`${ROW} h-11`}
            >
              <RowContent>{label}</RowContent>
            </a>
          </div>
        ))}
        <div data-morph-item>
          <button type="button" onClick={() => setSoundOn(!soundOn)} className={`${ROW} h-11`}>
            <RowContent>Sound {soundOn ? "on" : "off"}</RowContent>
          </button>
        </div>
      </nav>
    </div>
  );
}
