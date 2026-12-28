import { useEffect, useState } from "react";
import { useApp, type Panel } from "./store";
import { Sidebar } from "./components/Sidebar";
import { ChatPane } from "./components/ChatPane";
import { Composer } from "./components/Composer";
import { TerminalPane } from "./components/TerminalPane";
import { PlanPane } from "./components/PlanPane";
import { NotesPane } from "./components/NotesPane";
import { LogsPane } from "./components/LogsPane";
import { SettingsDialog } from "./components/SettingsDialog";

const PANELS: Array<[Panel, string]> = [
  ["terminal", "Terminal"],
  ["plan", "Kế hoạch"],
  ["notes", "Ghi chú"],
  ["logs", "Log"],
];

export default function App() {
  const init = useApp((s) => s.init);
  const { theme, setTheme, panel, setPanel, running, setSettingsOpen, currentId, sessions } = useApp();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    void init().then(() => setReady(true));
  }, [init]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.getElementById("session-search")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const title = sessions.find((s) => s.id === currentId)?.title ?? "";

  return (
    <div className="flex h-full">
      <Sidebar />
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 items-center justify-between border-b border-stone-200 px-5 dark:border-stone-800">
          <div className="flex items-center gap-2 text-sm">
            <span className={`h-2 w-2 rounded-full ${running ? "animate-pulse bg-amber-500" : "bg-emerald-500"}`} />
            <span className="max-w-md truncate font-medium">{title}</span>
          </div>
          <div className="flex items-center gap-1 text-sm">
            {currentId && (
              <a href={`/api/sessions/${currentId}/export.md`} className="rounded-lg px-2.5 py-1.5 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800">Xuất .md</a>
            )}
            <button onClick={() => setSettingsOpen(true)} className="rounded-lg px-2.5 py-1.5 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800">Cài đặt</button>
            <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="rounded-lg px-2.5 py-1.5 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800" aria-label="Đổi giao diện">
              {theme === "dark" ? "Sáng" : "Tối"}
            </button>
          </div>
        </header>

        {ready ? (
          <div className="flex min-h-0 flex-1">
            <section className="flex min-w-0 flex-1 flex-col">
              <ChatPane />
              <Composer />
            </section>
            <aside className="hidden w-[420px] shrink-0 flex-col border-l border-stone-200 dark:border-stone-800 lg:flex">
              <div className="flex gap-1 border-b border-stone-200 p-2 dark:border-stone-800">
                {PANELS.map(([id, label]) => (
                  <button key={id} onClick={() => setPanel(id)} className={`rounded-lg px-3 py-1.5 text-sm ${panel === id ? "bg-stone-200/80 font-medium dark:bg-stone-800" : "text-stone-500"}`}>
                    {label}
                  </button>
                ))}
              </div>
              <div className="min-h-0 flex-1 overflow-hidden">
                {panel === "terminal" && <TerminalPane />}
                {panel === "plan" && <PlanPane />}
                {panel === "notes" && <NotesPane />}
                {panel === "logs" && <LogsPane />}
              </div>
            </aside>
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center text-sm text-stone-400">Đang kết nối…</div>
        )}
      </main>
      <SettingsDialog />
    </div>
  );
}
