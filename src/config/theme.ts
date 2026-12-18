export const defaultTheme = {
  background: "#FFFFFF",
  surface: "#F5F5F7",
  secondary: "#2563FF",
  muted: "#71717A",
  primary: "#A020F0",
  foreground: "#050505",
  mutedForeground: "#71717A",
  border: "#E4E4E7",
  success: "#16A34A",
  error: "#DC2626",
  navigation: "#050505",
} as const;

export const themeCssVariables = (colors: import("@/types/business").BusinessConfig["colors"]) =>
  ({
    "--background": colors.background,
    "--surface": colors.surface,
    "--secondary": colors.secondary,
    "--muted": colors.muted,
    "--primary": colors.primary,
    "--foreground": colors.foreground,
    "--muted-foreground": colors.mutedForeground,
    "--border": colors.border,
    "--success": colors.success,
    "--error": colors.error,
    "--navigation": colors.navigation,
    "--surface-dark": "#111118",
    "--dark-border": "#27272A",
    "--primary-hover": "#8618D1",
    "--brand-gradient": "linear-gradient(110deg, #A020F0, #7028E4, #2563FF)",
    "--hero-background":
      "radial-gradient(ellipse at 70% 55%, #211039 0%, #111118 40%, #050505 80%)",
    "--radius": "6px",
    "--radius-card": "12px",
  }) as React.CSSProperties;