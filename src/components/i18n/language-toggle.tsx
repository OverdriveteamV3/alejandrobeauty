"use client";

import { cn } from "@/lib/utils";
import { type Locale } from "@/i18n/config";
import { useI18n } from "@/components/i18n/locale-provider";

type LanguageToggleProps = {
  className?: string;
  variant?: "header" | "admin";
};

export function LanguageToggle({ className, variant = "header" }: LanguageToggleProps) {
  const { locale, setLocale, switching, t } = useI18n();

  const options: { value: Locale; label: string }[] = [
    { value: "en", label: t("language.en") },
    { value: "es", label: t("language.es") },
  ];

  const isHeader = variant === "header";

  return (
    <div
      className={cn(
        "inline-flex items-center border p-px",
        isHeader
          ? "rounded-[4px] border-white/20 bg-black/35"
          : "rounded-full border-border bg-background p-0.5",
        className,
      )}
      role="group"
      aria-label={t("language.label")}
    >
      {options.map((option) => {
        const active = locale === option.value;
        return (
          <button
            key={option.value}
            type="button"
            disabled={switching}
            aria-pressed={active}
            onClick={() => setLocale(option.value)}
            className={cn(
              "font-semibold tracking-wide transition disabled:opacity-60",
              isHeader
                ? "min-h-[26px] min-w-[26px] rounded-[3px] text-[9px] leading-none"
                : "min-h-8 min-w-[2.35rem] rounded-full px-2.5 text-[11px]",
              active
                ? isHeader
                  ? "bg-[var(--primary)] text-white shadow-sm"
                  : "bg-primary text-white shadow-sm"
                : isHeader
                  ? "text-white/55 hover:bg-white/5 hover:text-white/90"
                  : "text-muted-foreground hover:bg-surface",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}