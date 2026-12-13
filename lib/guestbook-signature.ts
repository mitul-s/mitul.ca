/**
 * Guestbook signatures arrive as the outerHTML of the drawing pad's <svg>,
 * which is user-controlled and later rendered with dangerouslySetInnerHTML.
 * Instead of trying to strip bad markup, this rebuilds the SVG from scratch
 * using only the parts a drawing needs (width, height, and path data), each
 * checked against a strict character allowlist. Nothing else from the input
 * survives, so scripts, event handlers, and foreign elements can't get through.
 *
 * Runs on save and again on render, so rows stored before this existed are
 * cleaned too.
 *
 * Coordinates are also rounded to a tenth of a pixel. The drawing pad emits
 * ~15 decimal places per number, which made signatures ~70% larger than they
 * need to be; moving a point by at most 0.05px isn't visible.
 */

// Path commands, numbers, separators. No quotes or angle brackets.
const PATH_DATA = /^[MmLlHhVvCcSsQqTtAaZz0-9eE.,+\-\s]+$/;
const DIMENSION = /^\d{1,5}(?:\.\d+)?(?:px)?$/;
const NUMBER = /-?\d+(?:\.\d+)?(?:e[-+]?\d+)?/gi;

const roundCoordinates = (data: string) =>
  data.replace(NUMBER, (n) => String(Math.round(Number(n) * 10) / 10));

const SVG_OPEN_TAG = /^\s*<svg\b([^>]*)>/i;
const PATH_D = /<path\b[^<>]*?\sd="([^"]*)"/gi;

function readDimension(attributes: string, name: "width" | "height") {
  const match = attributes.match(new RegExp(`\\s${name}="([^"]*)"`, "i"));
  const value = match?.[1]?.trim();
  return value && DIMENSION.test(value) ? value : null;
}

export function sanitizeSignature(raw: unknown): string {
  if (typeof raw !== "string") return "";

  const openTag = raw.match(SVG_OPEN_TAG);
  if (!openTag) return "";

  const width = readDimension(openTag[1], "width");
  const height = readDimension(openTag[1], "height");

  const paths = Array.from(raw.matchAll(PATH_D), (match) => match[1].trim())
    .filter((data) => data && PATH_DATA.test(data))
    .map((data) => `<path d="${roundCoordinates(data)}"></path>`);

  const size = [
    width ? ` width="${width}"` : "",
    height ? ` height="${height}"` : "",
  ].join("");

  return `<svg${size}>${paths.join("")}</svg>`;
}
