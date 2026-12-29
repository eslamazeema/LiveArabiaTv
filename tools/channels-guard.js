#!/usr/bin/env node
/**
 * channels-guard.js
 * Blocks any change that loses channels or radio stations, or alters a stream URL.
 *
 * Usage:
 *   node tools/channels-guard.js --write    # create the manifest from the current good file
 *   node tools/channels-guard.js            # check the current file against the manifest
 *
 * Exit codes: 0 = safe, 1 = data loss or changed URLs (do not deploy), 2 = setup problem.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const DATA = process.env.CHANNELS_FILE || path.join(ROOT, 'channels_data.js');
const MANIFEST = process.env.CHANNELS_MANIFEST || path.join(ROOT, 'channels.manifest.json');

function readEntries(file) {
  if (!fs.existsSync(file)) {
    console.error('GUARD: data file not found: ' + file);
    process.exit(2);
  }
  const text = fs.readFileSync(file, 'utf8');
  const grab = (re) => [...text.matchAll(re)].map((m) => m[1]);
  return {
    ids: grab(/\bid\s*:\s*['"]([^'"]+)['"]/g),
    urls: grab(/streamUrl\s*:\s*['"]([^'"]+)['"]/g),
    fallbacks: grab(/fallbackUrl\s*:\s*['"]([^'"]+)['"]/g),
    radios: (text.match(/\?radio=/g) || []).length,
  };
}

function hashList(list) {
  return crypto.createHash('sha256').update([...list].sort().join('\n')).digest('hex');
}

function summary(e) {
  return {
    channels: e.urls.length,
    radios: e.radios,
    ids: e.ids.length,
    urlsHash: hashList(e.urls),
    fallbacksHash: hashList(e.fallbacks),
  };
}

const entries = readEntries(DATA);
const now = summary(entries);
const wantWrite = process.argv.includes('--write');

if (wantWrite) {
  const manifest = { ...now, urls: entries.urls, fallbacks: entries.fallbacks, ids: entries.ids, createdAt: new Date().toISOString() };
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
  console.log('GUARD: manifest written -> ' + MANIFEST);
  console.log('  channels: ' + now.channels + ', radios: ' + now.radios + ', ids: ' + now.ids);
  process.exit(0);
}

if (!fs.existsSync(MANIFEST)) {
  console.error('GUARD: no manifest at ' + MANIFEST + '. Run with --write once on a known-good file.');
  process.exit(2);
}

const base = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
const baseUrls = new Set(base.urls || []);
const nowUrls = new Set(entries.urls);
const missing = [...baseUrls].filter((u) => !nowUrls.has(u));
const added = [...nowUrls].filter((u) => !baseUrls.has(u));

const problems = [];
if (now.channels < (base.channels || 0)) problems.push('channel count dropped: ' + base.channels + ' -> ' + now.channels);
if (now.radios < (base.radios || 0)) problems.push('radio count dropped: ' + base.radios + ' -> ' + now.radios);
if (missing.length) problems.push(missing.length + ' stream URL(s) disappeared');
if (base.fallbacksHash && now.fallbacksHash !== base.fallbacksHash) problems.push('fallback URLs changed');
if (added.length) problems.push(added.length + ' new stream URL(s) (fine, but update the manifest deliberately)');

if (missing.length) {
  console.log('GUARD: missing stream URLs (first 20):');
  missing.slice(0, 20).forEach((u) => console.log('  - ' + u));
}

const blocking = problems.filter((p) => !p.includes('new stream URL'));
if (blocking.length) {
  console.error('GUARD: BLOCKED. This change loses data:');
  blocking.forEach((p) => console.error('  - ' + p));
  console.error('Fix the data file, or revert it: git checkout -- channels_data.js');
  process.exit(1);
}

if (added.length) {
  console.log('GUARD: ok, with ' + added.length + ' added URL(s). Review them, then run --write to accept.');
} else {
  console.log('GUARD: ok. channels ' + now.channels + ', radios ' + now.radios + ', nothing lost.');
}
process.exit(0);
