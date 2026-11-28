// Brand constants for email — computed from the design system's oklch tokens
// (packages/ui/src/styles/globals.css) and inlined as hex literals.
//
// Why not the theme itself: shadcn theming is CSS variables + cascade, and
// email clients (Gmail foremost) strip style blocks and ignore custom
// properties. Email demands inlined literals — so we share the brand VALUES,
// not the mechanism. If the theme ever changes, recompute these (the values
// below are exact conversions, not eyeballs).
export const brand = {
  /** --primary light: oklch(0.32 0.16 245) */
  primary: "#00317d",
  /** --foreground light: oklch(0.15 0.02 269.18) */
  foreground: "#080b14",
  /** --background light: oklch(0.985 0.008 235) */
  background: "#f5fbff",
  /** muted foreground approximation for secondary copy */
  muted: "#4c575f",
  /** --font-sans first family — email clients fall through the chain */
  fontFamily: "Inter, Arial, sans-serif",
  /** matches --radius-md scale used for buttons/cards */
  radius: "8px",
} as const;
