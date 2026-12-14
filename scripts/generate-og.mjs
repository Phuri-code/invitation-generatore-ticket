/**
 * Rasterises the OG/social preview image (social platforms do not render SVG).
 * Run: node scripts/generate-og.mjs
 */
import sharp from "sharp";
import { join } from "node:path";

const source = join(process.cwd(), "public", "images", "demo", "cover.svg");
const out = join(process.cwd(), "public", "images", "demo", "og-default.jpg");

await sharp(source, { density: 220 })
  .resize(1200, 630, { fit: "cover", position: "attention" })
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile(out);

console.log("wrote", out);
