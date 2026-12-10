#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const targetName = process.argv[2] || '.';
const targetDir = path.resolve(process.cwd(), targetName);
const sourceDir = __dirname;

if (targetName !== '.' && fs.existsSync(targetDir)) {
  console.error(`Error: Directory "${targetName}" already exists.`);
  process.exit(1);
}

if (targetName === '.' && fs.existsSync(targetDir) && fs.readdirSync(targetDir).length > 0) {
  console.error('Error: Current directory is not empty.');
  process.exit(1);
}

fs.mkdirSync(targetDir, { recursive: true });

// Copy everything from package root except CLI/internal files
const exclude = new Set(['index.js', 'node_modules', '.git', '.env']);

fs.cpSync(sourceDir, targetDir, {
  recursive: true,
  filter: (src) => {
    const relative = path.relative(sourceDir, src);
    if (!relative) return true; // allow root directory itself
    const topLevel = relative.split(path.sep)[0];
    return !exclude.has(topLevel);
  },
});

// Clean CLI-specific fields ("bin", "files") from the copied package.json
const copiedPkgPath = path.join(targetDir, 'package.json');
if (fs.existsSync(copiedPkgPath)) {
  const pkg = JSON.parse(fs.readFileSync(copiedPkgPath, 'utf8'));
  delete pkg.bin;
  delete pkg.files;
  fs.writeFileSync(copiedPkgPath, JSON.stringify(pkg, null, 2) + '\n');
}

// Rename _gitignore or npm-renamed .npmignore back to .gitignore if present
for (const candidate of ['_gitignore', '.npmignore']) {
  const srcPath = path.join(targetDir, candidate);
  const destPath = path.join(targetDir, '.gitignore');
  if (fs.existsSync(srcPath) && !fs.existsSync(destPath)) {
    fs.renameSync(srcPath, destPath);
  }
}

console.log(`\nProject created in ${targetDir}`);
console.log('\nNext steps:');
if (targetName !== '.') console.log(`  cd ${targetName}`);
console.log('  npm install');