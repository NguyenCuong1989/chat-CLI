import { useRef, useState, type KeyboardEvent } from "react";
import { useApp } from "../store";

export function Composer() {
  const { send, abort, running, attach, pending, detach } = useApp();
  const [text, setText] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const submit = async () => {
    if (!text.trim() || running) return;
    const value = text;
    setText("");
    await send(value);
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void submit();
    }
    if (e.key === "Escape" && running) void abort();
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-6 pb-6">
      {pending.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {pending.map((p) => (
            <span key={p.id} className="flex items-center gap-1.5 rounded-full bg-stone-200/80 px-3 py-1 text-xs dark:bg-stone-800">
              {p.name}
              <button onClick={() => detach(p.id)} className="text-stone-500 hover:text-stone-900 dark:hover:text-white" aria-label="Bỏ tệp">×</button>
            </span>
          ))}
        </div>
      )}
      <div className="rounded-2xl border border-stone-300 bg-white shadow-sm focus-within:border-stone-500 dark:border-stone-700 dark:bg-stone-900">
        <textarea
          id="composer"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKey}
          rows={2}
          placeholder="Nhập mục tiêu… (Enter gửi, Shift+Enter xuống dòng)"
          className="max-h-60 w-full resize-none bg-transparent px-4 pt-3 text-[15px] outline-none placeholder:text-stone-400"
        />
        <div className="flex items-center justify-between px-3 pb-2.5">
          <button
            onClick={() => fileRef.current?.click()}
            className="rounded-lg px-2 py-1 text-sm text-stone-500 hover:bg-stone-100 hover:text-stone-800 dark:hover:bg-stone-800"
          >
            + Đính kèm
          </button>
          <input
            ref={fileRef}
            type="file"
            multiple
            className="hidden"
            onChange={async (e) => {
              for (const f of Array.from(e.target.files ?? [])) await attach(f);
              e.target.value = "";
            }}
          />
          {running ? (
            <button onClick={() => void abort()} className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-500">
              Dừng
            </button>
          ) : (
            <button
              onClick={() => void submit()}
              disabled={!text.trim()}
              className="rounded-lg bg-stone-900 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-40 dark:bg-stone-100 dark:text-stone-900"
            >
              Gửi
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
