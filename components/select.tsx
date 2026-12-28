"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

type Option<T extends string> = { value: T; label: string };

/** Lista wyboru w stylu sklepu (zamiast systemowego <select>): klawiatura, Esc, klik poza zamyka. */
export function Select<T extends string>({
  value,
  onChange,
  options,
  label,
  icon,
  className = "",
}: {
  value: T;
  onChange: (v: T) => void;
  options: Option<T>[];
  label: string;
  icon?: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  const current = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const show = () => {
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };
  const pick = (i: number) => {
    onChange(options[i].value);
    setOpen(false);
    button.current?.focus();
  };

  function onKey(e: React.KeyboardEvent) {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        show();
      }
      return;
    }
    if (e.key === "Escape" || e.key === "Tab") setOpen(false);
    else if (e.key === "ArrowDown") setActive((a) => (a + 1) % options.length);
    else if (e.key === "ArrowUp") setActive((a) => (a - 1 + options.length) % options.length);
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(options.length - 1);
    else if (e.key === "Enter" || e.key === " ") pick(active);
    else return;
    if (e.key !== "Tab") e.preventDefault();
  }

  return (
    <div ref={root} className={`relative ${className}`} onKeyDown={onKey}>
      <button
        ref={button}
        type="button"
        onClick={() => (open ? setOpen(false) : show())}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`${label}: ${current.label}`}
        className={`field flex w-full items-center gap-2.5 rounded-full pr-4 pl-4 text-left font-medium ${open ? "border-blue ring-4 ring-blue/15" : ""}`}
      >
        {icon && <span className="text-muted">{icon}</span>}
        <span className="flex-1 whitespace-nowrap">{current.label}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }} className="text-muted">
          <ChevronDown className="h-4 w-4" />
        </motion.span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            id={id}
            role="listbox"
            aria-label={label}
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 z-30 mt-2 min-w-full origin-top-right overflow-hidden rounded-3xl border border-navy/10 bg-cream-50 p-1.5 shadow-[0_24px_50px_-20px_rgb(37_41_89/0.45)]"
          >
            {options.map((o, i) => {
              const sel = o.value === value;
              return (
                <li
                  key={o.value}
                  role="option"
                  aria-selected={sel}
                  onPointerEnter={() => setActive(i)}
                  onClick={() => pick(i)}
                  className={`relative flex cursor-pointer items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[15px] whitespace-nowrap transition-colors ${sel ? "font-semibold text-navy" : "text-navy/80"}`}
                >
                  {active === i && <motion.span layoutId={`${id}-hl`} className="absolute inset-0 -z-10 rounded-2xl bg-cream" transition={{ type: "spring", bounce: 0.15, duration: 0.3 }} />}
                  <span className="flex-1">{o.label}</span>
                  <Check className={`h-4 w-4 text-blue transition ${sel ? "opacity-100" : "opacity-0"}`} />
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
