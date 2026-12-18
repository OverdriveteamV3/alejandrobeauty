/** @locked Part of home hero — see `.cursor/rules/hero-locked.mdc`. */
import {
  heroSwivelDarkCapPath,
  heroSwivelGlowPath,
  heroSwivelWhitePath,
} from "@/config/hero-swivel-path";

/** Bottom swivel — dark cap + white fill + glow on one shared smooth edge. */
export function HeroSwivelDivider() {
  return (
    <div className="beauty-hero__divider pointer-events-none" aria-hidden>
      <svg viewBox="0 0 1440 130" className="beauty-hero__divider-svg" preserveAspectRatio="none">
        <defs>
          <linearGradient id="beauty-hero-swivel-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#A020F0" />
            <stop offset="45%" stopColor="#A020F0" />
            <stop offset="72%" stopColor="#7028E4" />
            <stop offset="100%" stopColor="#2563FF" />
          </linearGradient>
          <filter id="beauty-hero-swivel-blur" x="-12%" y="-100%" width="124%" height="260%">
            <feGaussianBlur stdDeviation="5" result="blur" />
          </filter>
        </defs>
        <path d={heroSwivelDarkCapPath} fill="#050505" />
        <path d={heroSwivelWhitePath} fill="#FFFFFF" />
        <path
          d={heroSwivelGlowPath}
          fill="none"
          stroke="url(#beauty-hero-swivel-gradient)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#beauty-hero-swivel-blur)"
          opacity="0.9"
        />
      </svg>
    </div>
  );
}