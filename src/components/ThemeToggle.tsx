"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { getDictionary } from "@/lib/i18n";
import type { Language, ThemePreference } from "@/lib/types";

interface ThemeToggleProps {
  lang: Language;
  preference: ThemePreference;
  onChange: (next: ThemePreference) => void;
}

export function ThemeToggle({ lang, preference, onChange }: ThemeToggleProps) {
  const t = getDictionary(lang);

  const options: Array<{
    value: ThemePreference;
    label: string;
    Icon: typeof Monitor;
  }> = [
    { value: "system", label: t.nav.themeSystem, Icon: Monitor },
    { value: "light", label: t.nav.themeLight, Icon: Sun },
    { value: "dark", label: t.nav.themeDark, Icon: Moon },
  ];

  return (
    <div
      role="group"
      aria-label={t.nav.themeGroupLabel}
      className="inline-flex items-center rounded-full border border-gold-400/20 bg-obsidian-900/95 p-0.5"
    >
      {options.map(({ value, label, Icon }) => {
        const isActive = preference === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => onChange(value)}
            aria-pressed={isActive}
            aria-label={label}
            title={label}
            data-testid={`theme-option-${value}`}
            className={`inline-flex h-6 w-6 items-center justify-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 sm:h-7 sm:w-7 ${
              isActive
                ? "bg-gold-400 text-obsidian-950"
                : "text-parchment-300 hover:text-gold-300"
            }`}
          >
            <Icon className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
