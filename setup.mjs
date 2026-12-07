#!/usr/bin/env node

/**
 * Cross-Platform Installer for Production AI-Assisted SWE Starter Kit
 * Works on Windows, macOS, and Linux with zero external dependencies (Node >= 18).
 *
 * Usage:
 *   node setup.mjs <target-project-dir> [--tool all|claude|cursor|copilot|codex] [--force] [--dry-run]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KIT_ROOT = path.dirname(fileURLToPath(import.meta.url));
const VALID_TOOLS = new Set(['all', 'claude', 'cursor', 'copilot', 'codex']);

function printHelp() {
  console.log(`
Production AI-Assisted SWE Starter Kit — Setup CLI

Usage:
  node setup.mjs <target-repo-path> [options]

Options:
  --tool <name>   Target AI tool: all | claude | cursor | copilot | codex (default: all)
  --force         Overwrite existing files in target repo (default: skip existing files safely)
  --dry-run       Preview every file operation without writing to disk
  -h, --help      Show this help message

Examples:
  node setup.mjs ../my-saas-app
  node setup.mjs ../my-saas-app --tool claude
  node setup.mjs C:/projects/api-server --tool cursor --dry-run
`);
}

function parseArgs(argv) {
  const args = { target: null, tool: 'all', force: false, dryRun: false, help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '-h' || token === '--help') {
      args.help = true;
    } else if (token === '--force') {
      args.force = true;
    } else if (token === '--dry-run') {
      args.dryRun = true;
    } else if (token === '--tool') {
      args.tool = (argv[i + 1] || '').toLowerCase();
      i += 1;
    } else if (token.startsWith('--tool=')) {
      args.tool = token.split('=')[1].toLowerCase();
    } else if (!token.startsWith('-') && !args.target) {
      args.target = token;
    } else {
      throw new Error(`Unknown argument: ${token}`);
    }
  }
  if (!VALID_TOOLS.has(args.tool)) {
    throw new Error(`Invalid --tool "${args.tool}". Expected one of: ${[...VALID_TOOLS].join(', ')}`);
  }
  return args;
}

function copyFileSafe(src, dest, { force, dryRun }, stats) {
  const exists = fs.existsSync(dest);
  if (exists && !force) {
    stats.skipped.push(dest);
    return;
  }
  if (!dryRun) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
  if (exists) {
    stats.overwritten.push(dest);
  } else {
    stats.copied.push(dest);
  }
}

function copyDirRecursive(srcDir, destDir, options, stats) {
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath, options, stats);
    } else if (entry.isFile()) {
      copyFileSafe(srcPath, destPath, options, stats);
    }
  }
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err.message}`);
    printHelp();
    process.exit(1);
  }

  if (opts.help || !opts.target) {
    printHelp();
    process.exit(opts.help ? 0 : 1);
  }

  const targetRoot = path.resolve(process.cwd(), opts.target);
  if (path.resolve(KIT_ROOT) === targetRoot) {
    console.error('Error: Target directory cannot be the starter kit folder itself.');
    process.exit(1);
  }

  if (!opts.dryRun) {
    fs.mkdirSync(targetRoot, { recursive: true });
  }

  const stats = { copied: [], overwritten: [], skipped: [] };

  // 1. Always install core context docs, templates, usage guide, and master AGENTS.md
  copyFileSafe(path.join(KIT_ROOT, 'AGENTS.md'), path.join(targetRoot, 'AGENTS.md'), opts, stats);
  copyFileSafe(path.join(KIT_ROOT, 'HOW-TO-USE.md'), path.join(targetRoot, 'docs', 'HOW-TO-USE.md'), opts, stats);
  copyDirRecursive(path.join(KIT_ROOT, 'docs'), path.join(targetRoot, 'docs'), opts, stats);
  copyDirRecursive(path.join(KIT_ROOT, 'templates'), path.join(targetRoot, 'templates'), opts, stats);

  const skillsSrc = path.join(KIT_ROOT, 'skills');

  // 2. Place tool-specific rules and skills folders
  if (opts.tool === 'all' || opts.tool === 'codex') {
    copyDirRecursive(skillsSrc, path.join(targetRoot, '.agents', 'skills'), opts, stats);
  }

  if (opts.tool === 'all' || opts.tool === 'claude') {
    copyFileSafe(path.join(KIT_ROOT, 'CLAUDE.md'), path.join(targetRoot, 'CLAUDE.md'), opts, stats);
    copyDirRecursive(skillsSrc, path.join(targetRoot, '.claude', 'skills'), opts, stats);
  }

  if (opts.tool === 'all' || opts.tool === 'cursor') {
    copyDirRecursive(skillsSrc, path.join(targetRoot, '.cursor', 'skills'), opts, stats);
  }

  if (opts.tool === 'all' || opts.tool === 'copilot') {
    copyFileSafe(
      path.join(KIT_ROOT, 'AGENTS.md'),
      path.join(targetRoot, '.github', 'copilot-instructions.md'),
      opts,
      stats
    );
    copyDirRecursive(skillsSrc, path.join(targetRoot, '.github', 'skills'), opts, stats);
  }

  const prefix = opts.dryRun ? '[DRY-RUN] ' : '';
  console.log(`\n${prefix}AI SWE Starter Kit installation summary -> ${targetRoot}`);
  console.log(`  Tool profile : ${opts.tool}`);
  console.log(`  Created      : ${stats.copied.length} file(s)`);
  console.log(`  Overwritten  : ${stats.overwritten.length} file(s)`);
  console.log(`  Skipped      : ${stats.skipped.length} existing file(s) (pass --force to overwrite)`);

  console.log(`
Next 3 steps inside ${targetRoot}:
  1. Open AGENTS.md and docs/architecture.md and fill in the [REPLACE] stack & command placeholders.
  2. (Optional, for browser UI tests) Install Chromium for playwright-skill:
       cd .agents/skills/playwright-skill && npm run setup
  3. Start your first task by prompting your AI agent:
       "Read AGENTS.md, then use swe-workflow to research and /grill-me on <feature>."
`);
}

main();
