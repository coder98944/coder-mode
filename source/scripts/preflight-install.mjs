import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(__dirname, "..");

function fail(message) {
  console.error(`BLOCKED: ${message}`);
  process.exit(1);
}

function sha256File(filePath) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

function walkFiles(baseDir, currentDir = baseDir) {
  const out = [];
  for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
    const full = path.join(currentDir, entry.name);
    const stat = fs.lstatSync(full);
    if (stat.isSymbolicLink()) {
      fail(`Package contains symlink (refusing unsafe source): ${full}`);
    }
    if (stat.isDirectory()) {
      out.push(...walkFiles(baseDir, full));
    } else if (stat.isFile()) {
      out.push(path.relative(baseDir, full).split(path.sep).join("/"));
    }
  }
  return out.sort();
}

function parseProjectArg(argv) {
  let projectArg = null;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--project") {
      if (i + 1 >= argv.length) fail("Missing value for --project.");
      if (projectArg !== null) fail("Multiple project paths provided.");
      projectArg = argv[++i];
    } else if (arg.startsWith("-")) {
      fail(`Unsupported flag '${arg}'. No bypass or force flags are allowed.`);
    } else {
      if (projectArg !== null) fail("Multiple project paths provided.");
      projectArg = arg;
    }
  }
  if (!projectArg || !projectArg.trim()) {
    fail("Explicit project directory is required (usage: node scripts/preflight-install.mjs --project <dir>).");
  }
  return projectArg;
}

function verifyPackageAndLoadSkills() {
  const manifestPath = path.join(pkgRoot, "MANIFEST.sha256");
  const sigPath = path.join(pkgRoot, "MANIFEST.sha256.sha256");
  let rawManifest, rawSig;
  try {
    rawManifest = fs.readFileSync(manifestPath, "utf8");
    rawSig = fs.readFileSync(sigPath, "utf8");
  } catch (err) {
    fail(`Cannot read package manifest/signature in ${pkgRoot}: ${err.code || err.message}`);
  }

  const expectedManifestHash = rawSig.trim().split(/\s+/)[0];
  const actualManifestHash = sha256File(manifestPath);
  if (!expectedManifestHash || expectedManifestHash !== actualManifestHash) {
    fail(`Package MANIFEST.sha256 integrity check failed (expected ${expectedManifestHash}, got ${actualManifestHash}).`);
  }

  const manifestEntries = new Map();
  const canonicalLower = new Set();
  for (const line of rawManifest.split(/\r?\n/).filter(Boolean)) {
    const m = line.match(/^([a-f0-9]{64})  (.+)$/);
    if (!m) fail(`Malformed MANIFEST.sha256 line: ${line}`);
    const rel = m[2];
    if (manifestEntries.has(rel)) fail(`Duplicate MANIFEST.sha256 entry: ${rel}`);
    const lower = rel.toLowerCase();
    if (canonicalLower.has(lower)) fail(`Case-alias duplicate in MANIFEST.sha256: ${rel}`);
    canonicalLower.add(lower);
    manifestEntries.set(rel, m[1]);
  }

  const excluded = new Set(["MANIFEST.sha256", "MANIFEST.sha256.sha256"]);
  const diskFiles = walkFiles(pkgRoot).filter((f) => !excluded.has(f));
  const diskSet = new Set(diskFiles);
  if (manifestEntries.size !== diskFiles.length) {
    fail(`Package inventory count mismatch: manifest=${manifestEntries.size}, disk=${diskFiles.length}.`);
  }
  for (const [rel, expectedHash] of manifestEntries.entries()) {
    if (!diskSet.has(rel)) {
      fail(`Canonical path missing or case-mismatched on disk for MANIFEST.sha256 entry: ${rel}`);
    }
    const full = path.join(pkgRoot, rel);
    if (sha256File(full) !== expectedHash) fail(`Corrupt package file: hash mismatch for ${rel}.`);
  }
  for (const rel of diskFiles) {
    if (!manifestEntries.has(rel)) fail(`Uninventoried file in package: ${rel}.`);
  }

  const REQUIRED_SKILLS = ["coder-mode", "diff-challenge", "etc-audit", "jit-sparring"];
  const manifestSkills = new Set();
  for (const rel of manifestEntries.keys()) {
    const m = rel.match(/^skills\/([^/]+)\/SKILL\.md$/);
    if (m) manifestSkills.add(m[1]);
  }
  const skillsDir = path.join(pkgRoot, "skills");
  let diskSkills = [];
  try {
    diskSkills = fs
      .readdirSync(skillsDir, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort();
  } catch (err) {
    fail(`Cannot read package skills directory ${skillsDir}: ${err.code || err.message}`);
  }
  const diskSkillsSet = new Set(diskSkills);
  const manifestMatches =
    manifestSkills.size === REQUIRED_SKILLS.length &&
    REQUIRED_SKILLS.every((s) => manifestSkills.has(s));
  const diskMatches =
    diskSkills.length === REQUIRED_SKILLS.length &&
    diskSkillsSet.size === REQUIRED_SKILLS.length &&
    REQUIRED_SKILLS.every((s) => diskSkillsSet.has(s));
  if (!manifestMatches || !diskMatches) {
    fail(
      `Authorized skill set mismatch: expected=[${REQUIRED_SKILLS.join(", ")}], manifest=[${[...manifestSkills].sort().join(", ")}], disk=[${diskSkills.join(", ")}].`
    );
  }
  return REQUIRED_SKILLS;
}

function inspectPath(targetPath) {
  try {
    const stat = fs.lstatSync(targetPath);
    return { exists: true, stat, error: null };
  } catch (err) {
    if (err && err.code === "ENOENT") {
      return { exists: false, stat: null, error: null };
    }
    return { exists: false, stat: null, error: err };
  }
}

function sameResolvedPath(a, b) {
  return process.platform === "win32" ? a.toLowerCase() === b.toLowerCase() : a === b;
}

function assertSafeExistingDirOrAbsent(targetPath, label) {
  const info = inspectPath(targetPath);
  if (info.error) {
    fail(`Cannot access ${label} '${targetPath}': ${info.error.code || info.error.message}`);
  }
  if (!info.exists) return false;
  if (info.stat.isSymbolicLink()) {
    fail(`Unsafe ${label} is a symlink/junction (stopping before traversal): ${targetPath}`);
  }
  if (!info.stat.isDirectory()) {
    fail(`Invalid ${label} is not a directory (stopping before traversal): ${targetPath}`);
  }
  let real;
  try {
    real = fs.realpathSync(targetPath);
  } catch (err) {
    fail(`Cannot resolve realpath for ${label} '${targetPath}': ${err.code || err.message}`);
  }
  if (!sameResolvedPath(real, targetPath)) {
    fail(`Redirected ${label} detected ('${targetPath}' -> '${real}'); stopping before traversal.`);
  }
  return true;
}

// 1. Validate package integrity and complete skill set BEFORE inspecting target project
const skillNames = verifyPackageAndLoadSkills();

// 2. Validate project root and ancestors
const projectInput = parseProjectArg(process.argv.slice(2));
const resolvedProject = path.resolve(projectInput);
const projectExists = assertSafeExistingDirOrAbsent(resolvedProject, "project root");
if (!projectExists) {
  fail(`Project directory does not exist: ${resolvedProject}`);
}
const realProject = fs.realpathSync(resolvedProject);

// 3. Validate .agents and .agents/skills ancestors BEFORE traversing descendants
const agentsDir = path.join(realProject, ".agents");
const skillsRoot = path.join(agentsDir, "skills");
const agentsExists = assertSafeExistingDirOrAbsent(agentsDir, ".agents ancestor");
const skillsRootExists = agentsExists ? assertSafeExistingDirOrAbsent(skillsRoot, ".agents/skills ancestor") : false;

// 4. Only if ancestors are valid real directories, inspect the 4 skill destinations
if (skillsRootExists) {
  const collisions = [];
  for (const name of skillNames) {
    const dest = path.join(skillsRoot, name);
    const info = inspectPath(dest);
    if (info.error) {
      collisions.push(`${dest} (inaccessible: ${info.error.code || info.error.message})`);
    } else if (info.exists) {
      let kind = "existing entry";
      if (info.stat.isSymbolicLink()) kind = "existing symlink/junction";
      else if (info.stat.isDirectory()) kind = "existing directory";
      else if (info.stat.isFile()) kind = "existing file";
      collisions.push(`${dest} (${kind})`);
    }
  }
  if (collisions.length > 0) {
    console.error(`BLOCKED: Collision detected in ${realProject}:`);
    for (const item of collisions) console.error(`- ${item}`);
    console.error("Stop and resolve manually before running skills add. Do not force-overwrite.");
    process.exit(1);
  }
}

console.log(`PASS: Clean first-install target verified for ${skillNames.length} skills (${skillNames.join(", ")})`);
console.log(`Package: ${pkgRoot}`);
console.log(`Project: ${realProject}`);
console.log(`Target:  ${skillsRoot}`);
