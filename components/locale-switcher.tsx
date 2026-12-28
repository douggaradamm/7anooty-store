"use client";

import { Check, ChevronDown, Languages } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Locale } from "@/lib/types";

const options: Array<{ value: Locale; label: string; code: string }> = [
  { value: "en", label: "English", code: "EN" },
  { value: "fr", label: "Français", code: "FR" },
  { value: "ar", label: "العربية", code: "AR" },
];

export function LocaleSwitcher({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const current = options.find((option) => option.value === locale) || options[0];

  function choose(value: Locale) {
    document.cookie = "7anooty-locale=" + value + "; path=/; max-age=31536000; SameSite=Lax";
    document.documentElement.lang = value;
    document.documentElement.dir = value === "ar" ? "rtl" : "ltr";
    setOpen(false);
    router.refresh();
  }

  return (
    <div className="locale-switcher">
      <button
        type="button"
        className="locale-trigger"
        aria-label="Choose language"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen(!open)}
      >
        <Languages size={16} strokeWidth={1.8} />
        <span>{current.code}</span>
        <ChevronDown size={14} className={open ? "chevron-up" : ""} />
      </button>
      {open && (
        <>
          <button className="menu-scrim" aria-label="Close language menu" onClick={() => setOpen(false)} />
          <div className="locale-menu" role="menu">
            {options.map((option) => (
              <button
                type="button"
                role="menuitemradio"
                aria-checked={locale === option.value}
                key={option.value}
                onClick={() => choose(option.value)}
              >
                <span lang={option.value} dir={option.value === "ar" ? "rtl" : "ltr"}>{option.label}</span>
                {locale === option.value ? <Check size={15} /> : <small>{option.code}</small>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
