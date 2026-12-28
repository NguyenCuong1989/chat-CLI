import type { AgentEvent, Attachment, SessionRow } from "@chat-cli/core";

export interface StoredMessage {
  role: "user" | "assistant";
  content: Array<{ type: string; text?: string }>;
}

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) throw new Error((await res.json().catch(() => ({ error: res.statusText }))).error ?? res.statusText);
  return (await res.json()) as T;
}

const send = (method: string, url: string, body?: unknown) =>
  fetch(url, {
    method,
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

export const api = {
  listSessions: (q = "") => fetch(`/api/sessions?q=${encodeURIComponent(q)}`).then((r) => json<{ sessions: SessionRow[] }>(r)),
  createSession: () => send("POST", "/api/sessions").then((r) => json<{ id: string }>(r)),
  getSession: (id: string) =>
    fetch(`/api/sessions/${id}`).then((r) => json<{ session: SessionRow; messages: StoredMessage[] }>(r)),
  renameSession: (id: string, title: string) => send("PATCH", `/api/sessions/${id}`, { title }),
  deleteSession: (id: string) => send("DELETE", `/api/sessions/${id}`),
  sendTurn: (id: string, text: string, attachmentIds: string[]) =>
    send("POST", `/api/sessions/${id}/turns`, { text, attachmentIds }).then((r) => json<{ accepted: boolean }>(r)),
  abort: (id: string) => send("POST", `/api/sessions/${id}/abort`),
  upload: (name: string, mime: string, dataBase64: string) =>
    send("POST", "/api/attachments", { name, mime, dataBase64 }).then((r) =>
      json<Pick<Attachment, "id" | "name"> & { kind: string }>(r),
    ),
  settings: () =>
    fetch("/api/settings").then((r) =>
      json<{ model: string; maxSteps: number; commandTimeoutS: number; workspace: string; apiKeyConfigured: boolean }>(r),
    ),
  saveSettings: (body: { model?: string; maxSteps?: number; commandTimeoutS?: number }) =>
    send("PUT", "/api/settings", body).then((r) => json<{ ok: boolean }>(r)),
  logs: (service: "server" | "web", lines = 300) =>
    fetch(`/api/logs?service=${service}&lines=${lines}`).then((r) => json<{ service: string; lines: string[]; note?: string }>(r)),
  notes: () => fetch("/api/capabilities").then((r) => json<{ notes: string[] }>(r)),
  note: (name: string) => fetch(`/api/capabilities/${name}`).then((r) => json<{ name: string; text: string }>(r)),
  saveNote: (name: string, text: string) => send("PUT", `/api/capabilities/${name}`, { text }).then((r) => json(r)),
};

/** Opens the live event stream for a session. Returns a close function. */
export function openEvents(sessionId: string, onEvent: (e: AgentEvent) => void): () => void {
  const es = new EventSource(`/api/sessions/${sessionId}/events`);
  es.onmessage = (m) => onEvent(JSON.parse(m.data) as AgentEvent);
  return () => es.close();
}
