import { useEffect, useState } from "react";
import { api } from "../api";

/** Capability notes: plain markdown the model reads on request. Editing them changes data, not logic. */
export function NotesPane() {
  const [names, setNames] = useState<string[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [saved, setSaved] = useState(true);

  useEffect(() => {
    void api.notes().then((r) => setNames(r.notes));
  }, []);

  const open = async (name: string) => {
    const note = await api.note(name);
    setActive(name);
    setText(note.text);
    setSaved(true);
  };

  const save = async () => {
    if (!active) return;
    await api.saveNote(active, text);
    setSaved(true);
  };

  return (
    <div className="flex h-full flex-col gap-3 p-4">
      <div className="flex flex-wrap gap-1.5">
        {names.map((n) => (
          <button
            key={n}
            onClick={() => void open(n)}
            className={`rounded-full px-2.5 py-1 text-xs ${n === active ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900" : "bg-stone-200/70 dark:bg-stone-800"}`}
          >
            {n}
          </button>
        ))}
        {names.length === 0 && <p className="text-sm text-stone-500">Chưa có ghi chú. Thêm file .md vào thư mục capabilities/.</p>}
      </div>
      {active && (
        <>
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setSaved(false);
            }}
            className="mono flex-1 resize-none rounded-lg border border-stone-200 bg-white p-3 text-xs outline-none focus:border-stone-400 dark:border-stone-700 dark:bg-stone-900"
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-400">{saved ? "Đã lưu" : "Chưa lưu"}</span>
            <button onClick={() => void save()} className="rounded-lg bg-stone-900 px-3 py-1.5 text-sm text-white dark:bg-stone-100 dark:text-stone-900">
              Lưu
            </button>
          </div>
        </>
      )}
    </div>
  );
}
