import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { Store } from "../src/store/index.js";

describe("store", () => {
  it("persists sessions, messages and settings across reopen", () => {
    const file = join(mkdtempSync(join(tmpdir(), "chatcli-store-")), "app.db");
    const s1 = new Store(file);
    s1.createSession("s1", "Hello");
    s1.appendMessages("s1", [
      { role: "user", content: [{ type: "text", text: "hi" }] },
      { role: "assistant", content: [{ type: "text", text: "yo" }] },
    ]);
    s1.setSetting("model", "claude-opus-5-5");
    s1.close();

    const s2 = new Store(file);
    expect(s2.getSession("s1")?.title).toBe("Hello");
    expect(s2.loadMessages("s1")).toHaveLength(2);
    expect(s2.getSetting("model")).toBe("claude-opus-5-5");
    expect(s2.listSessions("ell")).toHaveLength(1);
    s2.deleteSession("s1");
    expect(s2.listSessions()).toHaveLength(0);
    s2.close();
  });
});
