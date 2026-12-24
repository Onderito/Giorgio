"use client";

import { useContactAnimation } from "../animations/useContactAnimation";
import { ROW, RowContent, Shape, Surface } from "../morph/parts";
import { EMAIL, LINKS } from "./config";

export default function Contact() {
  const { rootRef, buttonRef, open, setOpen, copied, setCopied } = useContactAnimation();

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
    } catch {
      // Copie refusée par le navigateur : on ouvre l'application mail.
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <div ref={rootRef} data-from-bottom className="invisible relative isolate tracking-[-0.02em] text-[#212024]">
      <Shape />

      <button
        ref={buttonRef}
        data-morph-button
        type="button"
        aria-expanded={open}
        aria-controls="contact-card"
        onClick={() => setOpen(!open)}
        className="relative flex h-8 w-[82px] cursor-pointer items-center justify-center rounded-[4px] border border-[#ebe9e9] bg-[#e1e1e1] uppercase"
      >
        <span data-morph-label>Contact</span>
      </button>

      <div
        id="contact-card"
        data-morph-card
        className="invisible absolute bottom-0 right-0 h-[145px] w-[260px] overflow-hidden rounded-[6.4px] border border-transparent"
      >
        <Surface />
        <div className="relative flex h-[23px] items-center justify-between pl-3 uppercase">
          <span aria-hidden data-morph-title>
            Contact
          </span>
          <span
            data-morph-item
            className="absolute inset-x-0 bottom-0 h-px bg-[#b1b1b1]/50"
          />
          <button
            type="button"
            aria-label="Close"
            data-morph-item
            onClick={() => setOpen(false)}
            className="relative h-full cursor-pointer px-3 text-[14px] leading-none text-[#212024]/50 transition-colors hover:text-[#212024]"
          >
            ×
          </button>
        </div>

        <div data-morph-item>
          <button type="button" aria-label={`Copy ${EMAIL}`} onClick={copyEmail} className={`${ROW} h-10`}>
            <RowContent label="Email">
              <span className="grid overflow-hidden text-right">
                {[EMAIL, "Copied"].map((text, i) => (
                  <span
                    key={text}
                    data-copy-label
                    className={`col-start-1 row-start-1 ${i ? "invisible" : ""}`}
                  >
                    {text}
                  </span>
                ))}
              </span>
            </RowContent>
          </button>
          <span role="status" className="sr-only">
            {copied ? "Email copied" : ""}
          </span>
        </div>

        {LINKS.map(({ label, value, href, external }) => (
          <div key={label} data-morph-item>
            <a href={href} {...(external && { target: "_blank", rel: "noreferrer" })} className={`${ROW} h-10`}>
              <RowContent label={label}>{value}</RowContent>
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
