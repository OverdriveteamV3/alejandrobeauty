import type { ReactNode } from "react";

type IconProps = { className?: string };

function IconShell({
  id,
  accent,
  children,
  className,
}: {
  id: string;
  accent: "violet" | "blue" | "fuchsia" | "cyan";
  children: ReactNode;
  className?: string;
}) {
  const gradients: Record<typeof accent, [string, string]> = {
    violet: ["#A020F0", "#E879F9"],
    blue: ["#2563EB", "#38BDF8"],
    fuchsia: ["#9333EA", "#EC4899"],
    cyan: ["#0EA5E9", "#6366F1"],
  };
  const [c1, c2] = gradients[accent];

  return (
    <svg
      viewBox="0 0 64 64"
      className={className ?? "h-full w-full"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <defs>
        <linearGradient id={`${id}-stroke`} x1="14" y1="12" x2="50" y2="52" gradientUnits="userSpaceOnUse">
          <stop stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
        <linearGradient id={`${id}-fill`} x1="20" y1="16" x2="44" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor={c1} stopOpacity="0.22" />
          <stop offset="1" stopColor={c2} stopOpacity="0.08" />
        </linearGradient>
      </defs>
      {children}
    </svg>
  );
}

function starPath(cx: number, cy: number, r: number) {
  return `M ${cx} ${cy - r} ${cx + r * 0.28} ${cy - r * 0.28} ${cx + r} ${cy} ${cx + r * 0.28} ${cy + r * 0.28} ${cx} ${cy + r} ${cx - r * 0.28} ${cy + r * 0.28} ${cx - r} ${cy} ${cx - r * 0.28} ${cy - r * 0.28} Z`;
}

export function HighlightsScissorsIcon({ className }: IconProps) {
  const g = "hl-hair";
  return (
    <IconShell id={g} accent="violet" className={className}>
      <circle cx="22" cy="40" r="5.5" fill={`url(#${g}-fill)`} stroke={`url(#${g}-stroke)`} strokeWidth="1.6" />
      <circle cx="42" cy="40" r="5.5" fill={`url(#${g}-fill)`} stroke={`url(#${g}-stroke)`} strokeWidth="1.6" />
      <path
        d="M25.5 37.5 38.5 24.5M25.5 24.5 38.5 37.5"
        stroke={`url(#${g}-stroke)`}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M25 24.5c-1.5-2-3.5-3-5.5-2.2M39 24.5c1.5-2 3.5-3 5.5-2.2"
        stroke={`url(#${g}-stroke)`}
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.85"
      />
    </IconShell>
  );
}

export function HighlightsNailPolishIcon({ className }: IconProps) {
  const g = "hl-nails";
  return (
    <IconShell id={g} accent="blue" className={className}>
      <path
        d="M28 16v26"
        stroke={`url(#${g}-stroke)`}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M24 42h8"
        stroke={`url(#${g}-stroke)`}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <rect
        x="23"
        y="11"
        width="10"
        height="7"
        rx="2"
        fill={`url(#${g}-fill)`}
        stroke={`url(#${g}-stroke)`}
        strokeWidth="1.6"
      />
      <path
        d="M24 18h8v22c0 1.65-1.35 3-3 3h-2c-1.65 0-3-1.35-3-3V18Z"
        fill={`url(#${g}-fill)`}
        stroke={`url(#${g}-stroke)`}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M26 22h4" stroke={`url(#${g}-stroke)`} strokeWidth="1.5" strokeLinecap="round" opacity="0.9" />
      <path
        d="M32 11V9a2 2 0 0 0-4 0v2"
        stroke={`url(#${g}-stroke)`}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </IconShell>
  );
}

export function HighlightsLotusIcon({ className }: IconProps) {
  const g = "hl-beauty";
  return (
    <IconShell id={g} accent="fuchsia" className={className}>
      <path
        d="M32 44V29"
        stroke={`url(#${g}-stroke)`}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M32 32c-5-7.5-12.5-7.5-12.5-2.5S27 32 32 32"
        fill={`url(#${g}-fill)`}
        stroke={`url(#${g}-stroke)`}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M32 32c5-7.5 12.5-7.5 12.5-2.5S37 32 32 32"
        fill={`url(#${g}-fill)`}
        stroke={`url(#${g}-stroke)`}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M32 32c0-8.5-4-14-9.5-14-2.5 0-4.5 2.2-4.5 5.5 0 4.5 6 8.5 14 8.5"
        fill={`url(#${g}-fill)`}
        stroke={`url(#${g}-stroke)`}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M32 32c0-8.5 4-14 9.5-14 2.5 0 4.5 2.2 4.5 5.5 0 4.5-6 8.5-14 8.5"
        fill={`url(#${g}-fill)`}
        stroke={`url(#${g}-stroke)`}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </IconShell>
  );
}

export function HighlightsSparklesIcon({ className }: IconProps) {
  const g = "hl-team";
  const stroke = `url(#${g}-stroke)`;
  const fill = `url(#${g}-fill)`;
  return (
    <IconShell id={g} accent="cyan" className={className}>
      <path d={starPath(32, 28, 7)} fill={fill} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
      <path d={starPath(20, 38, 4.5)} fill={fill} stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />
      <path d={starPath(44, 38, 4)} fill={fill} stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />
    </IconShell>
  );
}