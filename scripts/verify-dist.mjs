import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

function parseArgs(argv) {
  const args = { dist: null, source: path.join(rootDir, "source"), originRepo: null };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--dist") args.dist = path.resolve(argv[++i]);
    else if (argv[i] === "--source") args.source = path.resolve(argv[++i]);
    else if (argv[i] === "--origin-repo") args.originRepo = path.resolve(argv[++i]);
  }
  if (!args.dist) {
    const version = fs.readFileSync(path.join(args.source, "VERSION"), "utf8").trim();
    args.dist = path.join(rootDir, "dist", `coder-mode-${version}`);
  }
  return args;
}

function sha256File(filePath) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

function walkTree(baseDir, currentDir = baseDir) {
  const files = [];
  const symlinks = [];
  for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
    const full = path.join(currentDir, entry.name);
    const stat = fs.lstatSync(full);
    if (stat.isSymbolicLink()) {
      symlinks.push(path.relative(baseDir, full).split(path.sep).join("/"));
      continue;
    }
    if (stat.isDirectory()) {
      const sub = walkTree(baseDir, full);
      files.push(...sub.files);
      symlinks.push(...sub.symlinks);
    } else if (stat.isFile()) {
      files.push(path.relative(baseDir, full).split(path.sep).join("/"));
    }
  }
  return { files: files.sort(), symlinks };
}

function extractStrictFrontmatter(content, label) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return { error: `Missing YAML frontmatter in ${label}` };
  const rawYaml = match[1];
  const map = {};
  for (const line of rawYaml.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (line.includes("\t")) return { error: `Tab character in YAML frontmatter of ${label}` };
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!m) return { error: `Invalid YAML line in ${label}: ${line}` };
    const [, key, rawVal] = m;
    if (key in map) return { error: `Duplicate YAML key in ${label}: ${key}` };
    const val = rawVal.trim();
    const isQuoted =
      (val.startsWith('"') && val.endsWith('"') && val.length >= 2) ||
      (val.startsWith("'") && val.endsWith("'") && val.length >= 2);
    if (!isQuoted && /:(\s|$)/.test(val)) {
      return { error: `Unquoted colon-space in plain YAML scalar (${label} key '${key}')` };
    }
    map[key] = isQuoted ? val.slice(1, -1) : val;
  }
  // Optional cross-check with Python PyYAML if available in environment
  try {
    execFileSync(
      "python",
      ["-c", "import sys, yaml; yaml.safe_load(sys.stdin.read())"],
      { input: rawYaml, stdio: ["pipe", "pipe", "pipe"] }
    );
  } catch (err) {
    if (err.status !== undefined && err.code !== "ENOENT") {
      return { error: `PyYAML rejected frontmatter in ${label}: ${err.stderr?.toString().trim()}` };
    }
  }
  return { map };
}

const { dist, source, originRepo } = parseArgs(process.argv.slice(2));
const failures = [];
const assert = (cond, msg) => {
  if (!cond) failures.push(msg);
};

// 1. Symlinks check
const { files: allDiskFiles, symlinks } = walkTree(dist);
assert(symlinks.length === 0, `Symlinks found: ${symlinks.join(", ")}`);

// 2. External fingerprint of MANIFEST.sha256
const manifestPath = path.join(dist, "MANIFEST.sha256");
const manifestSigPath = path.join(dist, "MANIFEST.sha256.sha256");
assert(fs.existsSync(manifestPath), "Missing MANIFEST.sha256");
assert(fs.existsSync(manifestSigPath), "Missing MANIFEST.sha256.sha256");
if (fs.existsSync(manifestPath) && fs.existsSync(manifestSigPath)) {
  const expectedSig = fs.readFileSync(manifestSigPath, "utf8").trim().split(/\s+/)[0];
  const actualSig = sha256File(manifestPath);
  assert(expectedSig === actualSig, `MANIFEST.sha256.sha256 mismatch: expected ${expectedSig}, got ${actualSig}`);
}

// 3. Bidirectional inventory & SHA-256
const excluded = new Set(["MANIFEST.sha256", "MANIFEST.sha256.sha256"]);
const diskPayload = allDiskFiles.filter((f) => !excluded.has(f));
const manifestEntries = new Map();
if (fs.existsSync(manifestPath)) {
  const lines = fs.readFileSync(manifestPath, "utf8").trim().split(/\r?\n/).filter(Boolean);
  for (const line of lines) {
    const m = line.match(/^([a-f0-9]{64})  (.+)$/);
    assert(Boolean(m), `Malformed MANIFEST line: ${line}`);
    if (m) {
      assert(!manifestEntries.has(m[2]), `Duplicate MANIFEST entry: ${m[2]}`);
      manifestEntries.set(m[2], m[1]);
    }
  }
}

for (const [rel, expectedHash] of manifestEntries.entries()) {
  const full = path.join(dist, rel);
  if (!fs.existsSync(full)) {
    failures.push(`Missing file from MANIFEST: ${rel}`);
  } else {
    const actualHash = sha256File(full);
    if (actualHash !== expectedHash) {
      failures.push(`Hash mismatch for ${rel}: expected ${expectedHash}, got ${actualHash}`);
    }
  }
}

for (const rel of diskPayload) {
  if (!manifestEntries.has(rel)) {
    failures.push(`Uninventoried extra file on disk: ${rel}`);
  }
}

// 4. 100% source-to-dist parity (every file in source/ must match dist/ byte-for-byte)
const { files: sourceFiles } = walkTree(source);
const mappedDistFiles = new Set();
for (const srcRel of sourceFiles) {
  let dstRel = srcRel;
  if (srcRel.startsWith("docs/")) {
    dstRel = `skills/coder-mode/references/${srcRel.slice("docs/".length)}`;
  }
  mappedDistFiles.add(dstRel);
  const srcFull = path.join(source, srcRel);
  const dstFull = path.join(dist, dstRel);
  assert(
    fs.existsSync(dstFull) && sha256File(srcFull) === sha256File(dstFull),
    `Source-to-dist desync for ${srcRel} -> ${dstRel}`
  );
}
for (const rel of diskPayload) {
  assert(mappedDistFiles.has(rel), `Dist file has no source counterpart: ${rel}`);
}

const expectedVersion = fs.readFileSync(path.join(source, "VERSION"), "utf8").trim();
const distVersion = fs.readFileSync(path.join(dist, "VERSION"), "utf8").trim();
assert(distVersion === expectedVersion, `VERSION mismatch: expected ${expectedVersion}, got ${distVersion}`);

if (originRepo) {
  for (const skillName of ["etc-audit", "jit-sparring", "diff-challenge"]) {
    for (const rel of ["SKILL.md", "agents/openai.yaml"]) {
      const origFile = path.join(originRepo, "skills", skillName, rel);
      const dstFile = path.join(dist, "skills", skillName, rel);
      assert(
        fs.existsSync(origFile) && fs.existsSync(dstFile) && sha256File(origFile) === sha256File(dstFile),
        `Origin repo parity failed for skills/${skillName}/${rel}`
      );
    }
  }
  for (const docRel of [
    "philosophy.md",
    "research/01-best-practices-claude-code.md",
    "research/02-building-effective-agents.md",
    "research/03-effective-harnesses.md",
    "research/04-pstack-poteto-mode.md",
  ]) {
    const origDoc = path.join(originRepo, "docs", docRel);
    const dstDoc = path.join(dist, "skills", "coder-mode", "references", docRel);
    assert(
      fs.existsSync(origDoc) && fs.existsSync(dstDoc) && sha256File(origDoc) === sha256File(dstDoc),
      `Origin repo doc parity failed for references/${docRel}`
    );
  }
}

// 5. Strict frontmatter & openai.yaml checks
for (const skillName of ["etc-audit", "jit-sparring", "diff-challenge", "coder-mode"]) {
  const skillMd = fs.readFileSync(path.join(dist, "skills", skillName, "SKILL.md"), "utf8");
  const { map: fm, error } = extractStrictFrontmatter(skillMd, `skills/${skillName}/SKILL.md`);
  assert(!error, error || "");
  if (fm) {
    assert(fm.name === skillName, `Frontmatter name mismatch in ${skillName}: ${fm.name}`);
    assert(Boolean(fm.description), `Missing description in ${skillName}`);
    assert(fm["disable-model-invocation"] === "true", `disable-model-invocation != true in ${skillName}`);
  }
  const yaml = fs.readFileSync(path.join(dist, "skills", skillName, "agents", "openai.yaml"), "utf8");
  assert(/allow_implicit_invocation:\s*false/.test(yaml), `allow_implicit_invocation != false in ${skillName}/agents/openai.yaml`);
}

// 6. Relative links (operational vs. historical citations in research/01..04.md)
const operationalFiles = [
  "README.md",
  "skills/coder-mode/SKILL.md",
  "skills/coder-mode/references/index.md",
  "skills/coder-mode/references/roles.md",
  "skills/coder-mode/references/handoff-contract.md",
  "skills/coder-mode/references/operational-guide.md",
  "skills/coder-mode/references/philosophy.md",
];
for (const rel of operationalFiles) {
  const full = path.join(dist, rel);
  const content = fs.readFileSync(full, "utf8");
  for (const m of content.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
    const target = m[1].split("#")[0];
    if (!target || /^https?:\/\//.test(target)) continue;
    const resolved = path.resolve(path.dirname(full), target);
    const relFromDist = path.relative(dist, resolved);
    assert(
      !relFromDist.startsWith("..") && fs.existsSync(resolved),
      `Broken or escaping relative link in ${rel}: ${m[1]}`
    );
  }
}

const allowedHistoricalTargets = new Set([
  "../../README.md",
  "../../skills/etc-audit/SKILL.md",
  "../../skills/jit-sparring/SKILL.md",
  "../../skills/diff-challenge/SKILL.md",
]);
for (const rFile of [
  "skills/coder-mode/references/research/01-best-practices-claude-code.md",
  "skills/coder-mode/references/research/02-building-effective-agents.md",
  "skills/coder-mode/references/research/03-effective-harnesses.md",
  "skills/coder-mode/references/research/04-pstack-poteto-mode.md",
]) {
  const full = path.join(dist, rFile);
  const content = fs.readFileSync(full, "utf8");
  for (const m of content.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
    const target = m[1].split("#")[0];
    if (!target || /^https?:\/\//.test(target)) continue;
    const resolved = path.resolve(path.dirname(full), target);
    const relFromDist = path.relative(dist, resolved);
    if (relFromDist.startsWith("..") || !fs.existsSync(resolved)) {
      assert(
        allowedHistoricalTargets.has(target),
        `Unexpected broken relative link in ${rFile}: ${m[1]}`
      );
    }
  }
}

const coderModeMd = fs.readFileSync(path.join(dist, "skills", "coder-mode", "SKILL.md"), "utf8");
assert(
  !/~\/\.gemini|~\/\.codex|\.agents\/skills|C:\\/i.test(coderModeMd),
  "coder-mode/SKILL.md must not assume a specific local skills directory"
);

// 7. Host / personal paths check
for (const rel of diskPayload) {
  const content = fs.readFileSync(path.join(dist, rel), "utf8");
  if (/C:\\|C:\/|\/Users\/|\/home\//i.test(content)) {
    failures.push(`Host/personal path found in ${rel}`);
  }
}

if (failures.length > 0) {
  console.error(`FAIL (${failures.length} issue(s)):`);
  for (const f of failures) console.error(`- ${f}`);
  process.exit(1);
}

console.log(`PASS: ${diskPayload.length} payload files verified (+ MANIFEST.sha256 & MANIFEST.sha256.sha256), version=${expectedVersion}`);
