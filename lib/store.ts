import { promises as fs } from "fs";
import path from "path";
import os from "os";
import type { DB } from "./types";
import { buildSeed } from "./seed";

// Determine safe storage directory (Vercel/serverless has a read-only root, /tmp is writable)
const isServerless = Boolean(
  process.env.VERCEL ||
  process.env.AWS_LAMBDA_FUNCTION_NAME ||
  process.env.LAMBDA_TASK_ROOT ||
  process.env.NETLIFY
);

const DATA_DIR = isServerless
  ? path.join(os.tmpdir(), "coaching-data")
  : path.join(process.cwd(), "data");

const STORE_PATH = path.join(DATA_DIR, "store.json");
export const uploadRoot = path.join(DATA_DIR, "uploads");

declare global {
  // eslint-disable-next-line no-var
  var __coaching_db: DB | undefined;
}

let queue: Promise<unknown> = Promise.resolve();

async function ensureDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.mkdir(uploadRoot, { recursive: true });
  } catch {
    // Non-fatal if filesystem doesn't allow mkdir, in-memory store will serve
  }
}

async function getOrInitDb(): Promise<DB> {
  if (globalThis.__coaching_db) {
    return globalThis.__coaching_db;
  }

  await ensureDir();

  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as DB;
    globalThis.__coaching_db = parsed;
    return parsed;
  } catch {
    // Build fresh seed if file not found or invalid
    const seeded = await buildSeed();
    globalThis.__coaching_db = seeded;
    try {
      await fs.writeFile(STORE_PATH, JSON.stringify(seeded, null, 2), "utf8");
    } catch {
      // Ignored in read-only environments
    }
    return seeded;
  }
}

async function persistToDisk(db: DB) {
  try {
    await ensureDir();
    const tmp = `${STORE_PATH}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(db), "utf8");
    await fs.rename(tmp, STORE_PATH).catch(async () => {
      await fs.copyFile(tmp, STORE_PATH).catch(() => undefined);
      await fs.unlink(tmp).catch(() => undefined);
    });
  } catch {
    // Non-fatal in read-only / ephemeral serverless environments
  }
}

export function readDb<T>(fn: (db: DB) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const db = await getOrInitDb();
    return fn(db);
  });
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function writeDb<T>(fn: (db: DB) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const db = await getOrInitDb();
    const result = await fn(db);
    // Asynchronously attempt disk persistence without blocking response or throwing
    persistToDisk(db).catch(() => undefined);
    return result;
  });
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function nid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

export function nowIso() {
  return new Date().toISOString();
}
