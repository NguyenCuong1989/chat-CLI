import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { Message } from "../llm/types.js";

export interface SessionRow {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
}

/** SQLite persistence for sessions, messages and settings. Uses Node's built-in driver. */
export class Store {
  private readonly db: DatabaseSync;

  constructor(file: string) {
    mkdirSync(dirname(file), { recursive: true });
    this.db = new DatabaseSync(file);
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY, title TEXT NOT NULL,
        created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
        role TEXT NOT NULL, content TEXT NOT NULL, created_at INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS messages_session ON messages(session_id, id);
      CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    `);
  }

  createSession(id: string, title: string): SessionRow {
    const now = Date.now();
    this.db
      .prepare("INSERT INTO sessions (id, title, created_at, updated_at) VALUES (?, ?, ?, ?)")
      .run(id, title, now, now);
    return { id, title, createdAt: now, updatedAt: now };
  }

  listSessions(query = ""): SessionRow[] {
    const rows = this.db
      .prepare(
        "SELECT id, title, created_at, updated_at FROM sessions WHERE title LIKE ? ORDER BY updated_at DESC",
      )
      .all(`%${query}%`) as Array<{ id: string; title: string; created_at: number; updated_at: number }>;
    return rows.map((r) => ({ id: r.id, title: r.title, createdAt: r.created_at, updatedAt: r.updated_at }));
  }

  getSession(id: string): SessionRow | undefined {
    const r = this.db.prepare("SELECT * FROM sessions WHERE id = ?").get(id) as
      | { id: string; title: string; created_at: number; updated_at: number }
      | undefined;
    return r && { id: r.id, title: r.title, createdAt: r.created_at, updatedAt: r.updated_at };
  }

  renameSession(id: string, title: string): void {
    this.db.prepare("UPDATE sessions SET title = ?, updated_at = ? WHERE id = ?").run(title, Date.now(), id);
  }

  deleteSession(id: string): void {
    this.db.prepare("DELETE FROM sessions WHERE id = ?").run(id);
  }

  appendMessages(sessionId: string, messages: Message[]): void {
    const insert = this.db.prepare(
      "INSERT INTO messages (session_id, role, content, created_at) VALUES (?, ?, ?, ?)",
    );
    const now = Date.now();
    this.db.exec("BEGIN");
    try {
      for (const m of messages) insert.run(sessionId, m.role, JSON.stringify(m.content), now);
      this.db.prepare("UPDATE sessions SET updated_at = ? WHERE id = ?").run(now, sessionId);
      this.db.exec("COMMIT");
    } catch (err) {
      this.db.exec("ROLLBACK");
      throw err;
    }
  }

  loadMessages(sessionId: string): Message[] {
    const rows = this.db
      .prepare("SELECT role, content FROM messages WHERE session_id = ? ORDER BY id")
      .all(sessionId) as Array<{ role: Message["role"]; content: string }>;
    return rows.map((r) => ({ role: r.role, content: JSON.parse(r.content) as Message["content"] }));
  }

  getSetting(key: string): string | undefined {
    const r = this.db.prepare("SELECT value FROM settings WHERE key = ?").get(key) as { value: string } | undefined;
    return r?.value;
  }

  setSetting(key: string, value: string): void {
    this.db
      .prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
      .run(key, value);
  }

  close(): void {
    this.db.close();
  }
}
