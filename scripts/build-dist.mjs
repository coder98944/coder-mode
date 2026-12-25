import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const sourceDir = path.join(rootDir, "source");
const version = fs.readFileSync(path.join(sourceDir, "VERSION"), "utf8").trim();
const distDir = path.join(rootDir, "dist", `coder-mode-${version}`);

function sha256File(filePath) {
  const hash = crypto.createHash("sha256");
  hash.update(fs.readFileSync(filePath));
  return hash.digest("hex");
}

function copyDirRecursive(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const dstPath = path.join(dst, entry.name);
    if (entry.isSymbolicLink()) {
      throw new Error(`Refusing symlink in source: ${srcPath}`);
    }
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, dstPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

function collectFiles(baseDir, currentDir = baseDir) {
  const results = [];
  for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
    const full = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(baseDir, full));
    } else if (entry.isFile()) {
      results.push(path.relative(baseDir, full).split(path.sep).join("/"));
    }
  }
  return results.sort();
}

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

fs.copyFileSync(path.join(sourceDir, "VERSION"), path.join(distDir, "VERSION"));
fs.copyFileSync(path.join(sourceDir, "README.md"), path.join(distDir, "README.md"));
copyDirRecursive(path.join(sourceDir, "scripts"), path.join(distDir, "scripts"));

for (const skillName of ["etc-audit", "jit-sparring", "diff-challenge", "coder-mode"]) {
  copyDirRecursive(
    path.join(sourceDir, "skills", skillName),
    path.join(distDir, "skills", skillName)
  );
}

const refsDir = path.join(distDir, "skills", "coder-mode", "references");
fs.copyFileSync(path.join(sourceDir, "docs", "philosophy.md"), path.join(refsDir, "philosophy.md"));
fs.copyFileSync(path.join(sourceDir, "docs", "operational-guide.md"), path.join(refsDir, "operational-guide.md"));
copyDirRecursive(path.join(sourceDir, "docs", "research"), path.join(refsDir, "research"));

const files = collectFiles(distDir);
const manifestLines = files.map((rel) => `${sha256File(path.join(distDir, rel))}  ${rel}`);
const manifestPath = path.join(distDir, "MANIFEST.sha256");
fs.writeFileSync(manifestPath, manifestLines.join("\n") + "\n", "utf8");

const manifestHash = sha256File(manifestPath);
fs.writeFileSync(path.join(distDir, "MANIFEST.sha256.sha256"), `${manifestHash}  MANIFEST.sha256\n`, "utf8");

console.log(`Built ${distDir}`);
console.log(`Files inventoried: ${files.length}`);
console.log(`MANIFEST.sha256 SHA-256: ${manifestHash}`);
