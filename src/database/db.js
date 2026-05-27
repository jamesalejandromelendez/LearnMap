import * as SQLite from 'expo-sqlite';

let db = null;
let dbPromise = null;

async function initDatabase() {
  const database = await SQLite.openDatabaseAsync('learnmap.db');
  await database.execAsync('PRAGMA journal_mode = WAL;');
  await database.execAsync(
    'CREATE TABLE IF NOT EXISTS roadmaps (id TEXT PRIMARY KEY, topic TEXT NOT NULL, title TEXT NOT NULL, description TEXT);'
  );
  await database.execAsync(
    'CREATE TABLE IF NOT EXISTS milestones (id TEXT PRIMARY KEY, roadmap_id TEXT NOT NULL, label TEXT NOT NULL, order_index INTEGER NOT NULL, key_concepts TEXT, FOREIGN KEY (roadmap_id) REFERENCES roadmaps(id) ON DELETE CASCADE);'
  );
  await database.execAsync(
    'CREATE TABLE IF NOT EXISTS notes (id TEXT PRIMARY KEY, title TEXT NOT NULL, content TEXT, date TEXT NOT NULL);'
  );
  await database.execAsync(
    'CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, pin TEXT NOT NULL, security_question TEXT NOT NULL, security_answer TEXT NOT NULL);'
  );
  return database;
}

export async function getDatabase() {
  if (db) return db;
  if (!dbPromise) {
    dbPromise = initDatabase().then((database) => {
      db = database;
      return db;
    });
  }
  return dbPromise;
}
