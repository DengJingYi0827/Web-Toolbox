// Builds the home-screen icons (iPhone "Add to Home Screen", Android install)
// from the site logo, into public/icons/.
//
//   npm run icons                       uses public/ToolIcon.png
//   npm run icons -- path/to/logo.png   uses a different (ideally 1024px) source
//
// The logo has its rounded corners drawn in, with transparent corners, and its
// white line art is actually transparent cut-outs. Phones apply their own mask
// and show transparency as black, so every icon here is a full, opaque square:
// transparency connected to the corners becomes the logo's background color,
// and the cut-outs inside become white (as they look on the site). The "maskable"
// Android icon also shrinks the logo into the safe zone (inner 80%), so a
// circle or squircle crop never cuts into it.
//
// Uses the Chrome already installed on this machine to resize (no image library).
import { chromium } from "playwright-core";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.resolve(
  root,
  process.argv[2] || path.join("public", "ToolIcon.png"),
);
const outDir = path.join(root, "public", "icons");

const ICONS = [
  { file: "apple-touch-icon.png", size: 180, scale: 1 },
  { file: "icon-192.png", size: 192, scale: 1 },
  { file: "icon-512.png", size: 512, scale: 1 },
  { file: "icon-maskable-512.png", size: 512, scale: 0.8 },
];

const dataUrl = `data:image/png;base64,${(await fs.readFile(source)).toString("base64")}`;
await fs.mkdir(outDir, { recursive: true });

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();

const results = await page.evaluate(
  async ({ dataUrl, icons }) => {
    const img = new Image();
    img.src = dataUrl;
    await img.decode();

    // Background color: sample the logo just inside its left edge, mid-height
    const probe = document.createElement("canvas");
    probe.width = img.width;
    probe.height = img.height;
    const pctx = probe.getContext("2d");
    pctx.drawImage(img, 0, 0);
    const [r, g, b] = pctx.getImageData(
      Math.round(img.width * 0.05),
      Math.round(img.height / 2),
      1,
      1,
    ).data;
    const bg = `rgb(${r}, ${g}, ${b})`;

    // Flatten the logo onto an opaque canvas at its own resolution
    const w = img.width;
    const h = img.height;
    const px = pctx.getImageData(0, 0, w, h);
    const d = px.data;
    // Flood fill from the four corners through non-opaque pixels
    const outside = new Uint8Array(w * h);
    const stack = [0, w - 1, (h - 1) * w, h * w - 1];
    while (stack.length) {
      const i = stack.pop();
      if (outside[i] || d[i * 4 + 3] === 255) continue;
      outside[i] = 1;
      const x = i % w;
      const y = (i - x) / w;
      if (x > 0) stack.push(i - 1);
      if (x < w - 1) stack.push(i + 1);
      if (y > 0) stack.push(i - w);
      if (y < h - 1) stack.push(i + w);
    }
    for (let i = 0; i < w * h; i++) {
      const a = d[i * 4 + 3] / 255;
      if (a === 1) continue;
      const fill = outside[i] ? [r, g, b] : [255, 255, 255];
      for (let c = 0; c < 3; c++) {
        d[i * 4 + c] = Math.round(d[i * 4 + c] * a + fill[c] * (1 - a));
      }
      d[i * 4 + 3] = 255;
    }
    const flat = document.createElement("canvas");
    flat.width = w;
    flat.height = h;
    flat.getContext("2d").putImageData(px, 0, 0);

    return {
      bg,
      sourceSize: img.width,
      files: icons.map(({ file, size, scale }) => {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, size, size);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        const drawn = size * scale;
        const offset = (size - drawn) / 2;
        ctx.drawImage(flat, offset, offset, drawn, drawn);
        return { file, base64: canvas.toDataURL("image/png").split(",")[1] };
      }),
    };
  },
  { dataUrl, icons: ICONS },
);

await browser.close();

for (const { file, base64 } of results.files) {
  await fs.writeFile(path.join(outDir, file), Buffer.from(base64, "base64"));
  console.log(`wrote public/icons/${file}`);
}
console.log(`background color: ${results.bg}`);
if (results.sourceSize < 512) {
  console.log(
    `\nNote: the source is only ${results.sourceSize}px, so the larger icons are upscaled ` +
      `and will look soft. Run again with a 1024px logo for sharp icons.`,
  );
}
