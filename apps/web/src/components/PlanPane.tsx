import { useApp } from "../store";

const MARK = { pending: "○", in_progress: "◐", done: "●" } as const;

export function PlanPane() {
  const plan = useApp((s) => s.plan());
  if (plan.length === 0) {
    return <p className="p-4 text-sm text-stone-500">Mô hình chưa lập kế hoạch cho mục tiêu này.</p>;
  }
  const done = plan.filter((p) => p.status === "done").length;
  return (
    <div className="p-4">
      <p className="mb-3 text-xs text-stone-500">{done} / {plan.length} xong</p>
      <ul className="space-y-2">
        {plan.map((item) => (
          <li key={item.id} className="flex gap-2 text-sm">
            <span className={item.status === "done" ? "text-emerald-600" : item.status === "in_progress" ? "text-amber-500" : "text-stone-400"}>
              {MARK[item.status]}
            </span>
            <span className={item.status === "done" ? "text-stone-400 line-through" : ""}>{item.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
