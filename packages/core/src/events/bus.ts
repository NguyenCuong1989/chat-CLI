import type { AgentEvent, AgentEventInput } from "./schema.js";

type Listener = (event: AgentEvent) => void;

/** In-process fan-out. The server and the CLI subscribe to the same stream. */
export class EventBus {
  private readonly listeners = new Map<string, Set<Listener>>();
  private readonly history = new Map<string, AgentEvent[]>();
  private readonly historyLimit: number;

  constructor(historyLimit = 2000) {
    this.historyLimit = historyLimit;
  }

  publish(input: AgentEventInput): AgentEvent {
    const event = { ...input, at: Date.now() } as AgentEvent;
    const log = this.history.get(event.sessionId) ?? [];
    log.push(event);
    if (log.length > this.historyLimit) log.splice(0, log.length - this.historyLimit);
    this.history.set(event.sessionId, log);
    for (const listener of this.listeners.get(event.sessionId) ?? []) listener(event);
    return event;
  }

  subscribe(sessionId: string, listener: Listener): () => void {
    const set = this.listeners.get(sessionId) ?? new Set<Listener>();
    set.add(listener);
    this.listeners.set(sessionId, set);
    return () => set.delete(listener);
  }

  /** Events already emitted for a session, used to replay on reconnect. */
  replay(sessionId: string): AgentEvent[] {
    return [...(this.history.get(sessionId) ?? [])];
  }
}
