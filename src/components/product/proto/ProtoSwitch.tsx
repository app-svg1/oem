"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import s from "./proto.module.css";

/**
 * The A/B switch on /prototypes/product-glass: shows one prototype at a time and keeps the choice in the address
 * (#a or #b), so a reload or a shared link opens the same one. Also links the sample products.
 */
export function ProtoSwitch({
  a,
  b,
  samples,
  current,
}: {
  a: ReactNode;
  b: ReactNode;
  samples: { slug: string; label: string }[];
  current: string;
}) {
  const [which, setWhich] = useState<"a" | "b">("a");
  useEffect(() => {
    const read = () => setWhich(window.location.hash === "#b" ? "b" : "a");
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const choose = (w: "a" | "b") => {
    setWhich(w);
    history.replaceState(null, "", `#${w}`);
  };
  return (
    <>
      <div className={s.switchBar}>
        <div className={s.seg} role="group" aria-label="Prototype">
          <button type="button" className={s.segBtn} aria-pressed={which === "a"} onClick={() => choose("a")}>
            A · One sheet
          </button>
          <button type="button" className={s.segBtn} aria-pressed={which === "b"} onClick={() => choose("b")}>
            B · Open canvas
          </button>
        </div>
        <div className={s.picker}>
          {samples.map((p) => (
            <Link key={p.slug} href={`/prototypes/product-glass/${p.slug}#${which}`} aria-current={p.slug === current ? "page" : undefined} className={s.pick}>
              {p.label}
            </Link>
          ))}
        </div>
      </div>
      {which === "a" ? a : b}
    </>
  );
}
