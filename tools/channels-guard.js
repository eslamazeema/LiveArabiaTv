#!/usr/bin/env node
/**
 * channels-guard.js  (v2)
 * Blocks any change that loses channels or radio entries, or alters a stream URL.
 *
 * Works whether channels_data.js stores quoted JSON keys ("id": "...") or plain JS
 * object keys (id: '...'), and whether or not the array is wrapped in a variable.
 *
 * Usage:
 *   node tools/channels-guard.js --write    # take the baseline from a known-good file
 *   node tools/channels-guard.js            # check the current file against the baseline
 *
 * Exit codes: 0 = safe, 1 = data loss or changed URLs (do not deploy), 2 = setup problem.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const DATA = process.env.CHANNELS_FILE || path.join(ROOT, 'channels_data.js');
const MANIFEST = process.env.CHANNELS_MANIFEST || path.join(ROOT, 'channels.manifest.json');

function fail(code, msg) {
  console.error('GUARD: ' + msg);
  process.exit(code);
}

if (!fs.existsSync(DATA)) fail(2, 'data file not found: ' + DATA);
const text = fs.readFileSync(DATA, 'utf8');

/* 1. Preferred path: pull out the array literal and parse it as JSON. */
function parseArray(src) {
  const start = src.indexOf('[');
  const end = src.lastIndexOf(']');
  if (start === -1 || end === -1 || end <= start) return null;
  const candidate = src.slice(start, end + 1);
  try {
    const parsed = JSON.parse(candidate);
    return Array.isArray(parsed) ? parsed : null;
  } catch (e) {
    return null;
  }
}

/* 2. Fallback: tolerant field scan, quoted or unquoted keys, single or double quotes. */
function scanFields(src, key) {
  const re = new RegExp('["\']?' + key + '["\']?\\s*:\\s*["\']([^"\']*)["\']', 'g');
  return [...src.matchAll(re)].map((m) => m[1]);
}


/* Count the entries inside a named array block ("const NAME = [" ... "\n];").
   Used to count radio stations structurally instead of guessing from the URL text. */
function blockStreamUrls(src, name) {
  const re = new RegExp('(?:const|let|var)\\s+' + name + '\\s*=\\s*\\[');
  const m = re.exec(src);
  if (!m) return -1;
  const start = src.indexOf('[', m.index);
  const end = src.indexOf('\n];', start);
  if (start === -1 || end === -1) return -1;
  return scanFields(src.slice(start, end), 'streamUrl').length;
}

const parsed = parseArray(text);
let entries;
if (parsed) {
  entries = parsed.map((e) => ({
    id: e.id != null ? String(e.id) : '',
    url: e.streamUrl || e.url || '',
    fallback: e.fallbackUrl || '',
    isRadio: /radio/i.test(JSON.stringify(e)),
  }));
} else {
  const ids = scanFields(text, 'id');
  const urls = scanFields(text, 'streamUrl');
  entries = urls.map((url, i) => ({
    id: ids[i] || '',
    url,
    fallback: scanFields(text, 'fallbackUrl')[i] || '',
    isRadio: /radio/i.test(url),
  }));
  if (!entries.length) fail(2, 'could not read any entries from ' + DATA + ' (no array, no streamUrl fields)');
}

const urls = entries.map((e) => e.url).filter(Boolean);
const fallbacks = entries.map((e) => e.fallback).filter(Boolean);
const ids = entries.map((e) => e.id).filter(Boolean);
const radiosBlock = blockStreamUrls(text, 'DEFAULT_RADIOS');
const radios = radiosBlock >= 0 ? radiosBlock : entries.filter((e) => e.isRadio).length;

const hash = (list) => crypto.createHash('sha256').update([...list].sort().join('\n')).digest('hex');
const now = {
  entries: entries.length,
  channels: urls.length,
  radios,
  ids: ids.length,
  urlsHash: hash(urls),
  fallbacksHash: hash(fallbacks),
};

if (now.channels === 0) fail(2, 'parsed zero stream URLs; refusing to write or check a baseline of zero');

if (process.argv.includes('--write')) {
  fs.writeFileSync(MANIFEST, JSON.stringify({ ...now, urls, fallbacks, ids, createdAt: new Date().toISOString() }, null, 2));
  console.log('GUARD: baseline written -> ' + MANIFEST);
  console.log('  entries ' + now.entries + ', stream URLs ' + now.channels + ', radios ' + now.radios + ', ids ' + now.ids);
  process.exit(0);
}

if (!fs.existsSync(MANIFEST)) fail(2, 'no baseline at ' + MANIFEST + '; run with --write on a known-good file');

const base = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
if (!base.channels) fail(2, 'baseline holds zero channels; re-run with --write on a known-good file');

const baseSet = new Set(base.urls || []);
const nowSet = new Set(urls);
const missing = [...baseSet].filter((u) => !nowSet.has(u));
const added = [...nowSet].filter((u) => !baseSet.has(u));

const blocking = [];
if (now.channels < base.channels) blocking.push('stream URL count dropped: ' + base.channels + ' -> ' + now.channels);
if (now.radios < (base.radios || 0)) blocking.push('radio entries dropped: ' + base.radios + ' -> ' + now.radios);
if (missing.length) blocking.push(missing.length + ' stream URL(s) disappeared');
if (base.fallbacksHash && now.fallbacksHash !== base.fallbacksHash) blocking.push('fallback URLs changed');

if (missing.length) {
  console.log('GUARD: missing stream URLs (first 20):');
  missing.slice(0, 20).forEach((u) => console.log('  - ' + u));
}

if (blocking.length) {
  console.error('GUARD: BLOCKED. This change loses data:');
  blocking.forEach((p) => console.error('  - ' + p));
  console.error('Revert the data file (git checkout -- channels_data.js) or restore the missing entries.');
  process.exit(1);
}

console.log('GUARD: ok. entries ' + now.entries + ', stream URLs ' + now.channels + ', radios ' + now.radios + ', nothing lost.');
if (added.length) console.log('GUARD: ' + added.length + ' new URL(s) added. Review them, then run --write to accept.');
process.exit(0);
