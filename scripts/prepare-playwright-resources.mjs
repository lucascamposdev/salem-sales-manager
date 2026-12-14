import { existsSync, cpSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";


const projectRoot = fileURLToPath(new URL("..", import.meta.url));

function resolveCacheDir() {
  if (process.env.PLAYWRIGHT_BROWSERS_PATH) {
    return process.env.PLAYWRIGHT_BROWSERS_PATH;
  }
  if (process.platform === "win32") {
    return join(process.env.LOCALAPPDATA ?? "", "ms-playwright");
  }
  if (process.platform === "darwin") {
    return join(process.env.HOME ?? "", "Library", "Caches", "ms-playwright");
  }
  return join(process.env.HOME ?? "", ".cache", "ms-playwright");
}

const browsersJsonPath = join(projectRoot, "node_modules", "playwright-core", "browsers.json");
const browsersJson = JSON.parse(readFileSync(browsersJsonPath, "utf8"));

function revisionFor(name) {
  const entry = browsersJson.browsers.find((browser) => browser.name === name);
  if (!entry) {
    throw new Error(`Não achei a revisão de "${name}" em playwright-core/browsers.json`);
  }
  return entry.revision;
}

const cacheDir = resolveCacheDir();
const outputDir = join(projectRoot, "resources", "ms-playwright");
mkdirSync(outputDir, { recursive: true });

const folders = [
  `chromium-${revisionFor("chromium")}`,
  `chromium_headless_shell-${revisionFor("chromium-headless-shell")}`,
  `ffmpeg-${revisionFor("ffmpeg")}`,
];

for (const folder of folders) {
  const source = join(cacheDir, folder);
  const destination = join(outputDir, folder);
  if (!existsSync(source)) {
    throw new Error(
      `Browser "${folder}" não encontrado em ${cacheDir}. Rode "npx playwright install chromium" e tente de novo.`,
    );
  }
  console.log(`Copiando ${folder}...`);
  cpSync(source, destination, { recursive: true });
}

console.log(`Browsers do Playwright prontos em ${outputDir}`);
