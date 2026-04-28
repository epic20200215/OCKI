import { readdir, stat, writeFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "..");
const VOICES_ROOT = path.join(PROJECT_ROOT, "assets", "sounds", "voices", "characters");
const OUTPUT_PATH = path.join(PROJECT_ROOT, "lib", "audio", "generatedNpcVoiceRegistry.ts");
const ALLOWED_EXTENSIONS = new Set([".mp3", ".wav", ".m4a"]);

async function listFiles(dirPath) {
  const entries = await readdir(dirPath, { withFileTypes: true });
  return entries.filter((entry) => entry.isFile()).map((entry) => entry.name);
}

async function main() {
  const registryEntries = [];

  try {
    const npcDirs = await readdir(VOICES_ROOT, { withFileTypes: true });
    for (const npcDir of npcDirs) {
      if (!npcDir.isDirectory()) continue;
      const npcId = npcDir.name;
      const reactionsDir = path.join(VOICES_ROOT, npcId, "reactions");
      try {
        const reactionDirStat = await stat(reactionsDir);
        if (!reactionDirStat.isDirectory()) continue;
      } catch {
        continue;
      }

      const files = await listFiles(reactionsDir);
      for (const fileName of files) {
        const ext = path.extname(fileName).toLowerCase();
        if (!ALLOWED_EXTENSIONS.has(ext)) continue;
        const intent = path.basename(fileName, ext);
        const relativePath = path
          .relative(path.join(PROJECT_ROOT, "lib", "audio"), path.join(reactionsDir, fileName))
          .replace(/\\/g, "/");
        registryEntries.push({
          key: `${npcId}:${intent}`,
          requirePath: relativePath.startsWith(".") ? relativePath : `./${relativePath}`,
        });
      }
    }
  } catch {
    // Keep an empty registry if the directory does not exist yet.
  }

  registryEntries.sort((a, b) => a.key.localeCompare(b.key));

  const content = `export const GENERATED_NPC_VOICE_SOURCES = {\n${registryEntries
    .map((entry) => `  '${entry.key}': require('${entry.requirePath}'),`)
    .join("\n")}\n} as const;\n`;

  await writeFile(OUTPUT_PATH, content, "utf8");
  console.log(`[assets] synced generated npc voice registry (${registryEntries.length} entries)`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
