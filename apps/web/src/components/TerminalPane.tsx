import { useMemo, useState } from "react";
import { useApp } from "../store";
import { commandText, toTerminalEntries, type TerminalEntry } from "../lib/terminal";

/** Shows each command the agent actually ran, with live output. Nothing here is simulated. */
export function TerminalPane() {
  const events = useApp((s) => s.events);
  const entries = useMemo(() => toTerminalEntries(events), [events]);
  const [filter, setFilter] = useState("");
  const shown = entries.filter((e) => !filter || commandText(e).toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="flex h-full flex-col bg-stone-950 text-stone-200">
      <div className="flex items-center gap-2 border-b border-stone-800 px-3 py-2">
        <span className="mono text-xs text-stone-500">terminal</span>
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="lọc lệnh"
          className="mono ml-auto w-40 rounded bg-stone-900 px-2 py-1 text-xs outline-none placeholder:text-stone-600"
        />
      </div>
      <div className="scroll-thin flex-1 space-y-3 overflow-y-auto p-3">
        {shown.length === 0 && <p className="mono text-xs text-stone-600">Chưa có lệnh nào được chạy.</p>}
        {shown.map((entry) => (
          <Command key={entry.callId} entry={entry} />
        ))}
      </div>
    </div>
  );
}

function Command({ entry }: { entry: TerminalEntry }) {
  const [open, setOpen] = useState(true);
  const status = !entry.done
    ? "đang chạy…"
    : entry.isError
      ? `lỗi · exit ${entry.exitCode ?? "—"}`
      : `exit ${entry.exitCode ?? 0}`;
  return (
    <div className="rounded-lg border border-stone-800 bg-stone-900/60">
      <button onClick={() => setOpen((v) => !v)} className="mono flex w-full items-start gap-2 px-3 py-2 text-left text-xs">
        <span className="text-emerald-400">$</span>
        <span className="min-w-0 flex-1 break-all text-stone-100">
          <span className="text-stone-500">{entry.tool} </span>
          {commandText(entry)}
        </span>
        <span className={entry.isError ? "text-red-400" : "text-stone-500"}>{status}</span>
      </button>
      {open && (
        <div className="border-t border-stone-800 px-3 py-2">
          <pre className="mono scroll-thin max-h-72 overflow-auto whitespace-pre-wrap text-xs leading-relaxed text-stone-300">
            {entry.output || (entry.done ? "(không có output)" : "")}
          </pre>
          {entry.durationMs !== undefined && (
            <p className="mono mt-1 text-[11px] text-stone-600">{entry.durationMs} ms</p>
          )}
        </div>
      )}
    </div>
  );
}
