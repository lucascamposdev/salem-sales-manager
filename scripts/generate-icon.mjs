import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import pngToIco from "png-to-ico";


const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const svgPath = join(projectRoot, "src", "renderer", "public", "ui", "salem_logo_white.svg");
const outputDir = join(projectRoot, "build");
const outputPath = join(outputDir, "icon.ico");

mkdirSync(outputDir, { recursive: true });

const svgBuffer = readFileSync(svgPath);
const sizes = [16, 24, 32, 48, 64, 128, 256];

const pngBuffers = await Promise.all(
  sizes.map((size) =>
    sharp(svgBuffer, { density: 384 })
      .resize({
        width: size,
        height: size,
        fit: "contain",
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .png()
      .toBuffer(),
  ),
);

const icoBuffer = await pngToIco(pngBuffers);
writeFileSync(outputPath, icoBuffer);
console.log(`Ícone gerado em ${outputPath}`);
