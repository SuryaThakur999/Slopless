#!/usr/bin/env node
// Copies the skill and everything it needs into skills/slopless/ so one folder installs on its own.
// A test fails when the copy drifts from the sources, so run `npm run build:skill` after editing them.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'skills', 'slopless');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.join(root, 'skill', 'SKILL.md'), path.join(out, 'SKILL.md'));
for (const d of ['agents', 'references', 'src']) fs.cpSync(path.join(root, d), path.join(out, d), { recursive: true });
fs.mkdirSync(path.join(out, 'bin'));
fs.copyFileSync(path.join(root, 'bin', 'slopless.mjs'), path.join(out, 'bin', 'slopless.mjs'));
console.log(`built ${path.relative(root, out)}`);
