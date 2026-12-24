import { useEffect, useState } from "react";
import { api } from "../api";

/** Đuôi log của server và web, làm mới mỗi 2 giây. Chỉ đọc. */
export function LogsPane() {
  const [service, setService] = useState<"server" | "web">("server");
  const [lines, setLines] = useState<string[]>([]);
  const [note, setNote] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [follow, setFollow] = useState(true);

  useEffect(() => {
    let alive = true;
    const load = () =>
      api
        .logs(service)
        .then((r) => {
          if (!alive) return;
          setLines(r.lines);
          setNote(r.note);
          setError(undefined);
        })
        .catch((e: unknown) => alive && setError(e instanceof Error ? e.message : String(e)));
    void load();
    const timer = follow ? window.setInterval(load, 2000) : undefined;
    return () => {
      alive = false;
      if (timer) window.clearInterval(timer);
    };
  }, [service, follow]);

  return (
    <div className="flex h-full flex-col gap-2 p-3">
      <div className="flex items-center gap-2">
        {(["server", "web"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setService(s)}
            className={`rounded-full px-2.5 py-1 text-xs ${s === service ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900" : "bg-stone-200/70 dark:bg-stone-800"}`}
          >
            {s}
          </button>
        ))}
        <button onClick={() => setFollow((v) => !v)} className="ml-auto rounded px-2 py-1 text-xs text-stone-500 hover:text-stone-200">
          {follow ? "tạm dừng" : "tiếp tục"}
        </button>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
      {note && <p className="text-xs text-stone-500">{note}</p>}
      <pre className="mono scroll-thin flex-1 overflow-auto whitespace-pre-wrap rounded-lg bg-stone-950 p-3 text-xs leading-relaxed text-stone-300">
        {lines.join("\n")}
      </pre>
    </div>
  );
}
