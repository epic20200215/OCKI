import { copyFile, mkdir } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "..");

function parseArgs(argv) {
  const args = {
    from: null,
    to: null,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];
    if (value === "--from") {
      args.from = argv[index + 1] ?? null;
      index += 1;
      continue;
    }
    if (value === "--to") {
      args.to = argv[index + 1] ?? null;
      index += 1;
      continue;
    }
  }

  if (!args.from || !args.to) {
    throw new Error("Usage: node scripts/install-generated-asset.mjs --from <source> --to <runtime-target>");
  }

  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const sourcePath = path.resolve(PROJECT_ROOT, args.from);
  const targetPath = path.resolve(PROJECT_ROOT, args.to);

  await mkdir(path.dirname(targetPath), { recursive: true });
  await copyFile(sourcePath, targetPath);

  console.log(`[assets] installed approved asset -> ${targetPath}`);
}

main().catch((error) => {
  console.error(`[assets] ${error.message}`);
  process.exit(1);
});
