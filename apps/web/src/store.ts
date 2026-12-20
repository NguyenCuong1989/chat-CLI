import { create } from "zustand";
import type { AgentEvent, SessionRow } from "@chat-cli/core";
import { api, openEvents, type StoredMessage } from "./api";
import { latestPlan } from "./lib/terminal";

export type Theme = "light" | "dark";
export type Panel = "terminal" | "plan" | "notes" | "logs";

export interface PendingFile {
  id: string;
  name: string;
}

interface State {
  sessions: SessionRow[];
  query: string;
  currentId: string | null;
  messages: StoredMessage[];
  events: AgentEvent[];
  running: boolean;
  error: string | null;
  theme: Theme;
  panel: Panel;
  pending: PendingFile[];
  settingsOpen: boolean;
  closeStream: (() => void) | null;

  init(): Promise<void>;
  search(q: string): Promise<void>;
  refreshSessions(): Promise<void>;
  open(id: string): Promise<void>;
  newChat(): Promise<void>;
  rename(id: string, title: string): Promise<void>;
  remove(id: string): Promise<void>;
  send(text: string): Promise<void>;
  abort(): Promise<void>;
  attach(file: File): Promise<void>;
  detach(id: string): void;
  setTheme(t: Theme): void;
  setPanel(p: Panel): void;
  setSettingsOpen(v: boolean): void;
  plan(): ReturnType<typeof latestPlan>;
}

const initialTheme = (): Theme => {
  const saved = localStorage.getItem("theme");
  if (saved === "light" || saved === "dark") return saved;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

export const useApp = create<State>((set, get) => ({
  sessions: [],
  query: "",
  currentId: null,
  messages: [],
  events: [],
  running: false,
  error: null,
  theme: initialTheme(),
  panel: "terminal",
  pending: [],
  settingsOpen: false,
  closeStream: null,

  async init() {
    await get().refreshSessions();
    const first = get().sessions[0];
    if (first) await get().open(first.id);
    else await get().newChat();
  },

  async search(q) {
    set({ query: q });
    await get().refreshSessions();
  },

  async refreshSessions() {
    const { sessions } = await api.listSessions(get().query);
    set({ sessions });
  },

  async open(id) {
    get().closeStream?.();
    const { messages } = await api.getSession(id);
    set({ currentId: id, messages, events: [], running: false, error: null, pending: [] });
    const close = openEvents(id, (event) => {
      if (get().currentId !== id) return;
      set((s) => ({ events: [...s.events, event] }));
      if (event.type === "turn_start") set({ running: true });
      if (event.type === "turn_end") {
        set({ running: false });
        void api.getSession(id).then(({ messages: m }) => set({ messages: m }));
        void get().refreshSessions();
      }
      if (event.type === "error" && event.turnId !== "system") set({ error: event.message });
    });
    set({ closeStream: close });
  },

  async newChat() {
    const { id } = await api.createSession();
    await get().refreshSessions();
    await get().open(id);
  },

  async rename(id, title) {
    await api.renameSession(id, title);
    await get().refreshSessions();
  },

  async remove(id) {
    await api.deleteSession(id);
    await get().refreshSessions();
    if (get().currentId === id) {
      const next = get().sessions[0];
      if (next) await get().open(next.id);
      else await get().newChat();
    }
  },

  async send(text) {
    const id = get().currentId;
    if (!id || !text.trim()) return;
    const ids = get().pending.map((p) => p.id);
    set({ pending: [], error: null, running: true });
    try {
      const res = await api.sendTurn(id, text.trim(), ids);
      if (!res.accepted) set({ running: false });
    } catch (err) {
      set({ running: false, error: err instanceof Error ? err.message : String(err) });
      return;
    }
    set((s) => ({ messages: [...s.messages, { role: "user", content: [{ type: "text", text: text.trim() }] }] }));
  },

  async abort() {
    const id = get().currentId;
    if (id) await api.abort(id);
  },

  async attach(file) {
    const data = await file.arrayBuffer();
    let binary = "";
    const bytes = new Uint8Array(data);
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i] ?? 0);
    const up = await api.upload(file.name, file.type || "application/octet-stream", btoa(binary));
    set((s) => ({ pending: [...s.pending, { id: up.id, name: up.name }] }));
  },

  detach(id) {
    set((s) => ({ pending: s.pending.filter((p) => p.id !== id) }));
  },

  setTheme(theme) {
    localStorage.setItem("theme", theme);
    set({ theme });
  },

  setPanel(panel) {
    set({ panel });
  },

  setSettingsOpen(v) {
    set({ settingsOpen: v });
  },

  plan() {
    return latestPlan(get().events);
  },
}));
