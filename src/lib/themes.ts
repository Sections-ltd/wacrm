/**
 * Single source of truth for the color-theme catalog.
 *
 * The CSS variables themselves live in `src/app/globals.css` under
 * `html[data-theme="..."]` blocks — that file is the one we paste
 * theme tokens into. This module only carries the metadata the UI
 * (settings picker, no-flash boot script) needs.
 *
 * Adding a new theme is a two-step change:
 *   1. Append the new `html[data-theme="<id>"]` block in globals.css
 *      with every token from an existing theme (use violet as the
 *      shape reference).
 *   2. Add an entry below. The order here drives the picker grid.
 */

export const THEME_IDS = [
  "violet",
  "emerald",
  "cobalt",
  "amber",
  "rose",
  "teal",
  "indigo",
  "orange",
  "cyan",
  "lime",
  "slate",
] as const;

export type ThemeId = (typeof THEME_IDS)[number];

export const DEFAULT_THEME: ThemeId = "violet";

export const STORAGE_KEY = "wacrm.theme";

/**
 * MODE — the light/dark dimension, orthogonal to the accent theme.
 *
 * The CSS variables live in `src/app/globals.css` under
 * `html[data-mode="..."]` blocks (neutral surfaces only). Applied
 * at runtime via `document.documentElement.dataset.mode`. Dark is
 * the historical default and stays the app's identity; light is the
 * opt-in eye-strain-friendly alternative.
 *
 * Persisted under its own localStorage key so it composes freely
 * with the accent choice (you can run Violet-light or Violet-dark).
 */
export const MODES = ["light", "dark"] as const;

export type Mode = (typeof MODES)[number];

export const DEFAULT_MODE: Mode = "dark";

export const MODE_STORAGE_KEY = "wacrm.mode";

export function isMode(value: unknown): value is Mode {
  return (
    typeof value === "string" && (MODES as ReadonlyArray<string>).includes(value)
  );
}

/**
 * FONT COLOUR — optional override of the main text colour.
 *
 * `default` leaves the light/dark mode's `--foreground` alone.
 * Any other value sets `data-font` on <html>, and globals.css
 * rewrites the foreground tokens after the mode block.
 */
export const FONT_COLOR_IDS = [
  "default",
  "white",
  "ivory",
  "slate",
  "navy",
  "black",
] as const;

export type FontColorId = (typeof FONT_COLOR_IDS)[number];

export const DEFAULT_FONT_COLOR: FontColorId = "default";

export const FONT_COLOR_STORAGE_KEY = "wacrm.font";

export function isFontColorId(value: unknown): value is FontColorId {
  return (
    typeof value === "string" &&
    (FONT_COLOR_IDS as ReadonlyArray<string>).includes(value)
  );
}

export interface FontColorMeta {
  id: FontColorId;
  /** Swatch shown in the picker. `null` means "follow the current mode". */
  swatch: string | null;
}

export const FONT_COLORS: ReadonlyArray<FontColorMeta> = [
  { id: "default", swatch: null },
  { id: "white", swatch: "oklch(0.985 0 0)" },
  { id: "ivory", swatch: "oklch(0.96 0.02 90)" },
  { id: "slate", swatch: "oklch(0.55 0.02 260)" },
  { id: "navy", swatch: "oklch(0.32 0.06 260)" },
  { id: "black", swatch: "oklch(0.18 0 0)" },
];

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  tagline: string;
  /**
   * Static swatch color for the picker chip. Hard-coded so the boot
   * script / picker cards don't need a getComputedStyle round trip
   * before the page settles. Must mirror `--primary` of the same
   * theme in globals.css.
   */
  swatch: string;
}

export const THEMES: ReadonlyArray<ThemeMeta> = [
  {
    id: "violet",
    name: "Violet",
    tagline: "The default — confident, slightly playful.",
    swatch: "oklch(0.526 0.247 293)",
  },
  {
    id: "emerald",
    name: "Emerald",
    tagline: "Growth-coded, nods at messaging without copying WhatsApp green.",
    swatch: "oklch(0.62 0.16 162)",
  },
  {
    id: "cobalt",
    name: "Cobalt",
    tagline: "Clean B2B-SaaS blue — calm and product-y.",
    swatch: "oklch(0.585 0.2 254)",
  },
  {
    id: "amber",
    name: "Amber",
    tagline: "Warm and friendly — feels good for SMB teams.",
    swatch: "oklch(0.745 0.16 65)",
  },
  {
    id: "rose",
    name: "Rose",
    tagline: "Bold and modern — D2C, creator-economy, lifestyle.",
    swatch: "oklch(0.645 0.22 16)",
  },
  {
    id: "teal",
    name: "Teal",
    tagline: "Fresh and calm — a cooler green-blue for busy inboxes.",
    swatch: "oklch(0.62 0.12 195)",
  },
  {
    id: "indigo",
    name: "Indigo",
    tagline: "Deep and steady — a richer blue-violet than cobalt.",
    swatch: "oklch(0.51 0.22 275)",
  },
  {
    id: "orange",
    name: "Orange",
    tagline: "Bright and energetic — warmer than amber.",
    swatch: "oklch(0.7 0.18 45)",
  },
  {
    id: "cyan",
    name: "Cyan",
    tagline: "Clear and modern — a light blue accent.",
    swatch: "oklch(0.72 0.12 220)",
  },
  {
    id: "lime",
    name: "Lime",
    tagline: "Sharp and vivid — a yellow-green highlight.",
    swatch: "oklch(0.78 0.18 130)",
  },
  {
    id: "slate",
    name: "Slate",
    tagline: "Quiet and neutral — a grey accent for a low-colour look.",
    swatch: "oklch(0.55 0.03 260)",
  },
];

export function isThemeId(value: unknown): value is ThemeId {
  return (
    typeof value === "string" &&
    (THEME_IDS as ReadonlyArray<string>).includes(value)
  );
}
