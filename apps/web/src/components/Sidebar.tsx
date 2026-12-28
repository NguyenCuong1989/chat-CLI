import { useState } from "react";
import { useApp } from "../store";

export function Sidebar() {
  const { sessions, currentId, open, newChat, search, query, rename, remove } = useApp();
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  const commit = async (id: string) => {
    if (draft.trim()) await rename(id, draft.trim());
    setEditing(null);
  };

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-stone-200 bg-stone-100/60 dark:border-stone-800 dark:bg-stone-900/60">
      <div className="flex items-center gap-2 p-3">
        <button
          onClick={() => void newChat()}
          className="flex-1 rounded-lg bg-stone-900 px-3 py-2 text-sm font-medium text-white hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-300"
        >
          Cuộc trò chuyện mới
        </button>
      </div>
      <div className="px-3 pb-2">
        <input
          id="session-search"
          value={query}
          onChange={(e) => void search(e.target.value)}
          placeholder="Tìm (Ctrl K)"
          className="w-full rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-stone-400 dark:border-stone-700 dark:bg-stone-900"
        />
      </div>
      <nav className="scroll-thin flex-1 overflow-y-auto px-2 pb-3">
        {sessions.map((s) => (
          <div
            key={s.id}
            className={`group flex items-center gap-1 rounded-lg px-2 py-2 text-sm ${
              s.id === currentId ? "bg-white shadow-sm dark:bg-stone-800" : "hover:bg-stone-200/60 dark:hover:bg-stone-800/60"
            }`}
          >
            {editing === s.id ? (
              <input
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={() => void commit(s.id)}
                onKeyDown={(e) => e.key === "Enter" && void commit(s.id)}
                className="min-w-0 flex-1 rounded bg-transparent outline-none"
              />
            ) : (
              <button
                onClick={() => void open(s.id)}
                onDoubleClick={() => {
                  setEditing(s.id);
                  setDraft(s.title);
                }}
                className="min-w-0 flex-1 truncate text-left"
                title="Nhấp đúp để đổi tên"
              >
                {s.title}
              </button>
            )}
            <button
              onClick={() => void remove(s.id)}
              className="invisible rounded px-1 text-stone-400 hover:text-red-600 group-hover:visible"
              aria-label="Xóa"
            >
              ×
            </button>
          </div>
        ))}
        {sessions.length === 0 && <p className="px-2 py-4 text-sm text-stone-400">Chưa có cuộc trò chuyện.</p>}
      </nav>
    </aside>
  );
}
