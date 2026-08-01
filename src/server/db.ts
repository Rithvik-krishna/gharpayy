import * as fs from "node:fs/promises";
import * as path from "node:path";
import { existsSync } from "node:fs";
import { SEED_PROPERTIES, getSeedLeads, getSeedActivities, getSeedFollowUps, getSeedTours } from "./seed";

// Schema Version
const CURRENT_VERSION = 1;

export interface DbSchema {
  version: number;
  updatedAt: string;
  leads: any[];
  activities: any[];
  followUps: any[];
  tours: any[];
  properties: any[];
}

const DB_DIR = path.resolve(process.cwd(), "src/server/data");
const DB_FILE = path.join(DB_DIR, "db.json");
const BACKUP_FILE = path.join(DB_DIR, "db.backup.json");
const TEMP_FILE = path.join(DB_DIR, "db.tmp.json");

// In-memory write queue to prevent concurrent write collisions
let writePromise: Promise<void> = Promise.resolve();

export async function ensureDbDir() {
  if (!existsSync(DB_DIR)) {
    await fs.mkdir(DB_DIR, { recursive: true });
  }
}

export async function readDb(): Promise<DbSchema> {
  await ensureDbDir();
  if (!existsSync(DB_FILE)) {
    // Generate initial seeded DB
    const initialDb: DbSchema = {
      version: CURRENT_VERSION,
      updatedAt: new Date().toISOString(),
      leads: getSeedLeads(),
      activities: getSeedActivities(),
      followUps: getSeedFollowUps(),
      tours: getSeedTours(),
      properties: SEED_PROPERTIES,
    };
    await writeDb(initialDb);
    return initialDb;
  }

  try {
    const data = await fs.readFile(DB_FILE, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    // Fall back to backup if main DB is corrupted
    if (existsSync(BACKUP_FILE)) {
      try {
        const backupData = await fs.readFile(BACKUP_FILE, "utf-8");
        return JSON.parse(backupData);
      } catch {
        // Backup corrupted too, return default schema
      }
    }
    throw err;
  }
}

export async function writeDb(schema: DbSchema): Promise<void> {
  // Push the write operation to the queue
  writePromise = writePromise.then(async () => {
    await ensureDbDir();

    // 1. Create backup of current file if it exists
    if (existsSync(DB_FILE)) {
      try {
        await fs.copyFile(DB_FILE, BACKUP_FILE);
      } catch (err) {
        console.error("Failed to write database backup:", err);
      }
    }

    // 2. Prepare schema updates
    schema.version = CURRENT_VERSION;
    schema.updatedAt = new Date().toISOString();

    const jsonString = JSON.stringify(schema, null, 2);

    // 3. Atomic write using temporary file
    try {
      await fs.writeFile(TEMP_FILE, jsonString, "utf-8");
      
      // If target file exists, on Windows rename can sometimes fail if locked. 
      // We attempt to rename, and if it fails, fallback to direct write to be safe.
      try {
        await fs.rename(TEMP_FILE, DB_FILE);
      } catch {
        await fs.writeFile(DB_FILE, jsonString, "utf-8");
        if (existsSync(TEMP_FILE)) {
          await fs.unlink(TEMP_FILE).catch(() => {});
        }
      }
    } catch (err) {
      console.error("Atomic database write failed:", err);
      // Fallback direct write
      await fs.writeFile(DB_FILE, jsonString, "utf-8");
    }
  });

  return writePromise;
}
