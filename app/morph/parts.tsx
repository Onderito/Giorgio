import type { ReactNode } from "react";

export const ROW =
  "group relative flex w-full cursor-pointer items-center justify-between overflow-hidden px-3 uppercase";

/** Au survol, un fond sombre monte du bas de la ligne. */
export function RowContent({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <>
      <span className="absolute inset-0 origin-bottom scale-y-0 bg-[#212024] transition-transform duration-300 ease-out group-hover:scale-y-100 group-focus-visible:scale-y-100" />
      {label && (
        <span className="relative opacity-50 transition-colors duration-300 group-hover:text-[#e1e1e1] group-focus-visible:text-[#e1e1e1]">
          {label}
        </span>
      )}
      <span className={`relative ${label ? "normal-case" : ""} transition-colors duration-300 group-hover:text-[#e1e1e1] group-focus-visible:text-[#e1e1e1]`}>
        {children}
      </span>
    </>
  );
}

/** Forme qui passe du bouton à la card : un contour et un fond, chacun fait de 4 disques et 2 barres. */
export function Shape() {
  return (
    <span aria-hidden data-shape className="pointer-events-none invisible absolute right-0 top-0 size-0">
      {[
        { inset: 0, color: "bg-[#b1b1b1]" },
        { inset: 1, color: "bg-[#dfdfdf]" },
      ].map(({ inset, color }) => (
        <span key={inset} data-shape-layer={inset}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`absolute left-0 top-0 size-10 origin-top-left rounded-full ${color}`} />
          ))}
          {[0, 1].map((i) => (
            <span key={i} className={`absolute left-0 top-0 h-[200px] w-[270px] origin-top-left ${color}`} />
          ))}
        </span>
      ))}
    </span>
  );
}

/** Fond définitif de la card, affiché quand la forme a fini de bouger. */
export function Surface() {
  return (
    <span
      aria-hidden
      data-morph-surface
      className="invisible absolute -inset-px rounded-[6.4px] border border-[#b1b1b1] bg-[#dfdfdf]"
    />
  );
}
