const { isAbsolute, join, relative, sep } = require("node:path");

const clientDir = join(__dirname, "client");
const serverDir = join(__dirname, "server");
const landingDir = join(__dirname, "landing");
const kitDir = join(__dirname, "packages", "ui");

/**
 * @param {string} filePath
 * @returns {string}
 */
function quoteFileArg(filePath) {
  if (/[\s'"]/u.test(filePath)) {
    return JSON.stringify(filePath);
  }
  return filePath;
}

/**
 * @param {string[]} absoluteOrCwdRelativePaths
 * @returns {string[]}
 */
function toClientRelativePosix(absoluteOrCwdRelativePaths) {
  return absoluteOrCwdRelativePaths.map((file) => {
    const abs = isAbsolute(file) ? file : join(process.cwd(), file);
    const rel = relative(clientDir, abs);
    if (rel.startsWith("..") || isAbsolute(rel)) {
      throw new Error(`lint-staged: expected a path under client/, got ${file} (resolved: ${abs})`);
    }
    return rel.split(sep).join("/");
  });
}

/**
 * @param {string[]} absoluteOrCwdRelativePaths
 * @returns {string[]}
 */
function toServerRelativePosix(absoluteOrCwdRelativePaths) {
  return absoluteOrCwdRelativePaths.map((file) => {
    const abs = isAbsolute(file) ? file : join(process.cwd(), file);
    const rel = relative(serverDir, abs);
    if (rel.startsWith("..") || isAbsolute(rel)) {
      throw new Error(`lint-staged: expected a path under server/, got ${file} (resolved: ${abs})`);
    }
    return rel.split(sep).join("/");
  });
}

/**
 * @param {string[]} files
 * @returns {string[]}
 */
function clientTsTasks(files) {
  if (files.length === 0) {
    return [];
  }
  const rel = toClientRelativePosix(files);
  return [
    `prettier --ignore-path client/.prettierignore --write ${files.map((f) => JSON.stringify(f)).join(" ")}`,
    `npm exec -w @set-forge/client -- eslint --config eslint.config.ts --fix ${rel.map(quoteFileArg).join(" ")}`,
  ];
}

/**
 * @param {string[]} files
 * @returns {string[]}
 */
function clientCssTasks(files) {
  if (files.length === 0) {
    return [];
  }
  const rel = toClientRelativePosix(files);
  return [
    `prettier --ignore-path client/.prettierignore --write ${files.map((f) => JSON.stringify(f)).join(" ")}`,
    `npm exec -w @set-forge/client -- stylelint --fix ${rel.map(quoteFileArg).join(" ")}`,
  ];
}

/**
 * @param {string[]} files
 * @returns {string[]}
 */
function kitTsTasks(files) {
  const quoted = files.map((f) => JSON.stringify(f)).join(" ");
  const rel = files.map((f) => quoteFileArg(relative(kitDir, f).split(sep).join("/"))).join(" ");
  return [`prettier --write ${quoted}`, `npm exec -w @set-forge/ui -- eslint --config eslint.config.ts --fix ${rel}`];
}

/**
 * @param {string[]} files
 * @returns {string[]}
 */
function sharedCssTasks(files) {
  const quoted = files.map((f) => JSON.stringify(f)).join(" ");
  return [`prettier --write ${quoted}`, `stylelint --config client/stylelint.config.mjs --fix ${quoted}`];
}

/**
 * @param {string[]} files
 * @returns {string[]}
 */
function landingTsTasks(files) {
  const quoted = files.map((f) => JSON.stringify(f)).join(" ");
  const rel = files.map((f) => quoteFileArg(relative(landingDir, f).split(sep).join("/"))).join(" ");
  return [`prettier --write ${quoted}`, `npm exec -w @set-forge/landing -- eslint --config eslint.config.ts --fix ${rel}`];
}

function serverTsTasks(files) {
  if (files.length === 0) {
    return [];
  }
  const rel = toServerRelativePosix(files);
  return [
    `prettier --write ${files.map((f) => JSON.stringify(f)).join(" ")}`,
    `npm exec -w @set-forge/server -- eslint --fix ${rel.map(quoteFileArg).join(" ")}`,
  ];
}

module.exports = {
  "client/**/*.{ts,tsx}": clientTsTasks,
  "client/{src,.storybook}/**/*.css": clientCssTasks,
  "packages/ui/**/*.{ts,tsx}": kitTsTasks,
  "packages/ui/src/**/*.css": sharedCssTasks,
  "landing/{src,scripts}/**/*.{ts,tsx}": landingTsTasks,
  "landing/src/**/*.css": sharedCssTasks,
  "{scripts/**/*.ts,packages/eslint-config/**/*.ts,eslint.config.ts}": ["prettier --write", "eslint --fix"],
  "lint-staged.config.cjs": ["eslint --fix"],
  "server/{src,test}/**/*.ts": serverTsTasks,
};
