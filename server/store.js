import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSeed } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = path.join(__dirname, 'data');
export const UPLOAD_DIR = path.join(__dirname, 'uploads');
const DB_FILE = path.join(DATA_DIR, 'db.json');

let db = null;

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

function readFromDisk() {
  if (!fs.existsSync(DB_FILE)) return null;
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch (err) {
    console.error('Could not read db.json, reseeding.', err.message);
    return null;
  }
}

export function getDb() {
  if (db) return db;
  db = readFromDisk();
  if (!db) {
    db = buildSeed();
    save();
  }
  return db;
}

let saving = false;
export function save() {
  if (!db || saving) return;
  saving = true;
  try {
    const tmp = `${DB_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
    fs.renameSync(tmp, DB_FILE);
  } finally {
    saving = false;
  }
}

export function resetDb() {
  db = buildSeed();
  save();
  return db;
}

export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

export function nowIso() {
  return new Date().toISOString();
}

export function logActivity(actor, action, target = '') {
  const data = getDb();
  data.activities.unshift({
    id: uid('act'),
    actor: actor || 'System',
    action,
    target,
    at: nowIso(),
  });
  data.activities = data.activities.slice(0, 200);
  save();
}
