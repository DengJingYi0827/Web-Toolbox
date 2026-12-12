// Shared by the site and scripts/screenshots.mjs so both agree on file names.
// e.g. "https://www.irasutoya.com/" -> "irasutoya-com"
export function screenshotSlug(url) {
  const { hostname, pathname, search } = new URL(url);
  return `${hostname.replace(/^www\./, "")}${pathname}${search}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const SCREENSHOT_DIR = "screenshots";
export const SCREENSHOT_EXT = "jpg";

// In the browser: the card image for a tool. Uses the auto screenshot when one
// exists (see npm run screenshots), otherwise the hand-made "img" field.
export function cardImage(item, available) {
  const slug = screenshotSlug(item.url);
  if (available.has(slug)) {
    return `${import.meta.env.BASE_URL}${SCREENSHOT_DIR}/${slug}.${SCREENSHOT_EXT}`;
  }
  return item.img;
}

export async function loadScreenshotList() {
  try {
    const res = await fetch(
      `${import.meta.env.BASE_URL}${SCREENSHOT_DIR}/index.json`,
    );
    return new Set(res.ok ? await res.json() : []);
  } catch {
    return new Set();
  }
}
