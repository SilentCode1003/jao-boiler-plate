#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Get target folder name from CLI argument (e.g., npx your-pkg my-app), default to current folder
const targetName = process.argv[2] || '.';
const targetDir = path.resolve(process.cwd(), targetName);
const templateDir = path.join(__dirname, 'template');

if (targetName !== '.' && fs.existsSync(targetDir)) {
  console.error(`Error: Directory "${targetName}" already exists.`);
  process.exit(1);
}

// Create target folder if needed and copy the whole template structure
fs.mkdirSync(targetDir, { recursive: true });
fs.cpSync(templateDir, targetDir, { recursive: true });

// Rename _gitignore back to .gitignore
const gitignoreSrc = path.join(targetDir, '_gitignore');
const gitignoreDest = path.join(targetDir, '.gitignore');
if (fs.existsSync(gitignoreSrc)) {
  fs.renameSync(gitignoreSrc, gitignoreDest);
}

console.log(`\nProject created in ${targetDir}`);
console.log('\nNext steps:');
if (targetName !== '.') console.log(`  cd ${targetName}`);
console.log('  npm install');