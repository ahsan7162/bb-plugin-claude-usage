export type Glyph = { key: number; char: string; digit: number | null };

/**
 * A printed figure as glyphs, each keyed by its distance from the decimal point, so when "$99.10"
 * becomes "$672.14" every digit keeps its own column and only new columns are added.
 */
export function glyphsOf(text: string): Glyph[] {
  const dot = text.indexOf(".");
  const point = dot >= 0 ? dot : text.search(/\d(?!.*\d)/) + 1;
  return [...text].map((char, i) => ({ key: i - point, char, digit: char >= "0" && char <= "9" ? Number(char) : null }));
}

/** What is left without the number: "$", "%", "B". A change here is another unit, and rolling between units means nothing. */
export const unitOf = (text: string) => text.replace(/[\d.,]/g, "");
