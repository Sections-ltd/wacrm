import { describe, expect, it } from "vitest";
import {
  FONT_COLOR_IDS,
  FONT_COLORS,
  THEME_IDS,
  THEMES,
  isFontColorId,
  isThemeId,
} from "./themes";

describe("theme catalog", () => {
  it("lists every theme id once, with a matching picker entry", () => {
    expect(new Set(THEME_IDS).size).toBe(THEME_IDS.length);
    expect(THEMES.map((theme) => theme.id)).toEqual([...THEME_IDS]);
  });

  it("accepts the new accent colours and rejects unknown ids", () => {
    expect(isThemeId("teal")).toBe(true);
    expect(isThemeId("slate")).toBe(true);
    expect(isThemeId("whatsapp")).toBe(false);
  });
});

describe("font colour catalog", () => {
  it("includes default plus the extra text colours", () => {
    expect(FONT_COLORS.map((color) => color.id)).toEqual([...FONT_COLOR_IDS]);
    expect(isFontColorId("default")).toBe(true);
    expect(isFontColorId("navy")).toBe(true);
    expect(isFontColorId("violet")).toBe(false);
  });
});
