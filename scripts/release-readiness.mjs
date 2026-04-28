import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, "..");

const requiredFiles = [
  "assets/generated-asset-specs.json",
  "lib/assets/generatedArtRegistry.ts",
  "lib/npc/generatedNpcProfiles.ts",
  "scripts/build-android-apk.ps1",
  "docs/phase3-acceptance-checklist.md",
];

const baseCommandSteps = [
  { label: "Generated art coverage", command: "npm", args: ["run", "validate:assets"] },
  { label: "ESLint", command: "npm", args: ["run", "lint"] },
  { label: "TypeScript typecheck", command: "npm", args: ["run", "typecheck"] },
  { label: "Regression tests", command: "npm", args: ["run", "test"] },
  { label: "Task shape validation", command: "npm", args: ["run", "validate:tasks"] },
  { label: "Task schema validation", command: "npm", args: ["run", "validate:schema"] },
];

function fail(message) {
  console.error(`[release] ${message}`);
  process.exit(1);
}

function checkRequiredFiles() {
  const missing = requiredFiles.filter((file) => !existsSync(resolve(projectRoot, file)));
  if (missing.length > 0) {
    fail(`Missing required files:\n- ${missing.join("\n- ")}`);
  }
  console.log(`[release] required files ok (${requiredFiles.length})`);
}

function runStep(step) {
  console.log(`[release] ${step.label}...`);
  const command =
    step.command === "npm" && process.env.npm_execpath ? process.execPath : step.command;
  const args =
    step.command === "npm" && process.env.npm_execpath
      ? [process.env.npm_execpath, ...step.args]
      : step.args;
  const result = spawnSync(command, args, {
    cwd: projectRoot,
    stdio: "inherit",
  });
  if (result.status !== 0) {
    fail(`${step.label} failed with exit code ${result.status ?? "unknown"}.`);
  }
}

function resolveAssetSteps() {
  if (process.env.OPENAI_API_KEY) {
    return [
      {
        label: "Ensure generated assets",
        command: "npm",
        args: ["run", "assets:ensure"],
      },
    ];
  }

  console.log("[release] OPENAI_API_KEY not set, skipping generation and validating existing art");
  return [
    {
      label: "Sync generated asset registries",
      command: "npm",
      args: ["run", "assets:sync-registry"],
    },
  ];
}

function main() {
  checkRequiredFiles();
  [...resolveAssetSteps(), ...baseCommandSteps].forEach(runStep);
  console.log("[release] release readiness passed");
}

main();
