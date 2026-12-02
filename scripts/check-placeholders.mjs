import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const TEXT_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".json",
  ".mdx",
  ".md",
  ".css",
]);

const ISI_PATTERN = /\[ISI:[^\]]*\]/g;
const FOTO_PATTERN = /\bFOTO:\s*[^\n"'`<>]+/g;

function parseTargetDirs(argv) {
  const dirArgs = argv
    .filter((arg) => arg.startsWith("--dir="))
    .map((arg) => arg.slice("--dir=".length).trim())
    .filter(Boolean);

  return dirArgs.length > 0 ? dirArgs : ["src", "content"];
}

function collectFiles(dirPath, results = []) {
  let entries;
  try {
    entries = readdirSync(dirPath, { withFileTypes: true });
  } catch {
    return results;
  }

  for (const entry of entries) {
    if (entry.name === "node_modules" || entry.name === ".next" || entry.name === ".git") {
      continue;
    }
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      collectFiles(fullPath, results);
    } else if (entry.isFile() && TEXT_EXTENSIONS.has(path.extname(entry.name))) {
      results.push(fullPath);
    }
  }
  return results;
}

function scanFile(filePath, rootDir) {
  const findings = [];
  const raw = readFileSync(filePath, "utf8");
  const lines = raw.split(/\r?\n/);
  const relativePath = path.relative(rootDir, filePath).replaceAll("\\", "/");

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? "";
    for (const pattern of [ISI_PATTERN, FOTO_PATTERN]) {
      pattern.lastIndex = 0;
      let match;
      while ((match = pattern.exec(line)) !== null) {
        findings.push({
          file: relativePath,
          line: i + 1,
          match: match[0].trim(),
        });
      }
    }
  }

  return findings;
}

function main() {
  const rootDir = process.cwd();
  const targetDirs = parseTargetDirs(process.argv.slice(2));
  const files = [];

  for (const dir of targetDirs) {
    const absDir = path.resolve(rootDir, dir);
    try {
      if (statSync(absDir).isDirectory()) {
        collectFiles(absDir, files);
      }
    } catch {
      // Lewati direktori yang belum ada
    }
  }

  const allFindings = files.flatMap((file) => scanFile(file, rootDir));

  if (allFindings.length > 0) {
    console.error(
      `Ditemukan ${allFindings.length} placeholder yang belum diisi (${targetDirs.join(", ")}):`
    );
    for (const item of allFindings) {
      console.error(`  - ${item.file}:${item.line} -> ${item.match}`);
    }
    process.exit(1);
  }

  console.log(`Bersih: tidak ada placeholder [ISI: ...] atau FOTO: di ${targetDirs.join(", ")}.`);
}

main();
