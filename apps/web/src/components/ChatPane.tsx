import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useApp } from "../store";
import type { StoredMessage } from "../api";

function textOf(m: StoredMessage): string {
  return m.content.filter((b) => b.type === "text").map((b) => b.text ?? "").join("\n");
}

export function ChatPane() {
  const { messages, events, running, error } = useApp();
  const liveText = running ? liveAssistantText(events) : "";

  return (
    <div className="scroll-thin flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-8">
        {messages.length === 0 && !running && <EmptyState />}
        {messages.map((m, i) => {
          const text = textOf(m);
          return text ? <Bubble key={i} role={m.role} text={text} /> : null;
        })}
        {running && liveText && <Bubble role="assistant" text={liveText} streaming />}
        {running && !liveText && <Thinking />}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}

function liveAssistantText(events: ReturnType<typeof useApp.getState>["events"]): string {
  let start = 0;
  for (let i = events.length - 1; i >= 0; i--) {
    if (events[i]?.type === "turn_start") {
      start = i;
      break;
    }
  }
  return events
    .slice(start)
    .filter((e): e is Extract<typeof e, { type: "llm_text" }> => e.type === "llm_text")
    .map((e) => e.delta)
    .join("");
}

function Bubble({ role, text, streaming }: { role: "user" | "assistant"; text: string; streaming?: boolean }) {
  if (role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-stone-200/70 px-4 py-2.5 text-[15px] leading-relaxed dark:bg-stone-800">
          {text}
        </div>
      </div>
    );
  }
  return (
    <div className="prose prose-stone max-w-none text-[15px] leading-relaxed dark:prose-invert prose-pre:rounded-xl prose-pre:bg-stone-900 prose-pre:text-stone-100">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
      {streaming && <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-stone-400 align-middle" />}
    </div>
  );
}

function Thinking() {
  return (
    <div className="flex items-center gap-1.5 text-sm text-stone-400">
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-400" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-400 [animation-delay:150ms]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-400 [animation-delay:300ms]" />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="mt-24 text-center">
      <p className="text-2xl font-semibold tracking-tight">Bạn muốn làm gì trên máy này?</p>
      <p className="mt-2 text-sm text-stone-500">
        Mô tả mục tiêu. Mình sẽ tự chọn lệnh, đọc kết quả và đi tiếp cho tới khi xong.
      </p>
    </div>
  );
}
