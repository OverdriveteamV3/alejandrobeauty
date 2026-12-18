/** @locked Home hero swivel geometry — see `.cursor/rules/hero-locked.mdc`. */
/**
 * Swivel mask — smooth continuous curve, viewBox 0 0 1440 130.
 * Left edge stays low (y≈124) so hero black continues; white only below the curve.
 */

export const heroSwivelEdgePath =
  "M 0 124 C 200 124 340 108 460 100 C 580 92 700 52 820 28 C 940 16 1060 14 1180 24 C 1300 34 1400 48 1440 54";

/** Dark cap above the curve (matches hero #050505). */
export const heroSwivelDarkCapPath = `${heroSwivelEdgePath} L 1440 0 L 0 0 Z`;

export const heroSwivelWhitePath = `${heroSwivelEdgePath} L 1440 130 L 0 130 Z`;

export const heroSwivelGlowPath = heroSwivelEdgePath;