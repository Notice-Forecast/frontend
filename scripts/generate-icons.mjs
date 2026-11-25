import sharp from "sharp";
import { readFile } from "node:fs/promises";

const svg = await readFile("public/icon.svg");
const out = (name) => `public/${name}`;

await Promise.all([
  sharp(svg).resize(192).png().toFile(out("icon-192x192.png")),
  sharp(svg).resize(512).png().toFile(out("icon-512x512.png")),
  sharp(svg).resize(180).png().toFile(out("apple-touch-icon.png")),
  sharp(svg)
    .resize(410)
    .extend({ top: 51, bottom: 51, left: 51, right: 51, background: "#2563eb" })
    .png()
    .toFile(out("icon-maskable-512x512.png")),
]);
