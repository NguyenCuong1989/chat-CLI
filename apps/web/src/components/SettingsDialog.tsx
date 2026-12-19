import { useEffect, useState } from "react";
import { api } from "../api";
import { useApp } from "../store";

const MODELS = ["claude-sonnet-5-5", "claude-opus-5-5", "claude-haiku-5-5"];

export function SettingsDialog() {
  const { settingsOpen, setSettingsOpen } = useApp();
  const [form, setForm] = useState<{ model: string; maxSteps: number; commandTimeoutS: number; workspace: string; apiKeyConfigured: boolean } | null>(null);

  useEffect(() => {
    if (settingsOpen) void api.settings().then(setForm);
  }, [settingsOpen]);

  if (!settingsOpen || !form) return null;

  const save = async () => {
    await api.saveSettings({ model: form.model, maxSteps: form.maxSteps, commandTimeoutS: form.commandTimeoutS });
    setSettingsOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/30 p-4" onClick={() => setSettingsOpen(false)}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-stone-900">
        <h2 className="text-lg font-semibold">Cài đặt</h2>
        <div className="mt-5 space-y-4 text-sm">
          <label className="block">
            <span className="text-stone-500">Mô hình</span>
            <select value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className="mt-1 w-full rounded-lg border border-stone-300 bg-transparent px-3 py-2 dark:border-stone-700">
              {MODELS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-stone-500">Số bước tối đa mỗi lượt</span>
            <input type="number" min={1} max={200} value={form.maxSteps} onChange={(e) => setForm({ ...form, maxSteps: Number(e.target.value) })} className="mt-1 w-full rounded-lg border border-stone-300 bg-transparent px-3 py-2 dark:border-stone-700" />
          </label>
          <label className="block">
            <span className="text-stone-500">Thời gian tối đa mỗi lệnh (giây)</span>
            <input type="number" min={1} max={3600} value={form.commandTimeoutS} onChange={(e) => setForm({ ...form, commandTimeoutS: Number(e.target.value) })} className="mt-1 w-full rounded-lg border border-stone-300 bg-transparent px-3 py-2 dark:border-stone-700" />
          </label>
          <div>
            <span className="text-stone-500">Khóa API</span>
            <p className="mt-1 text-stone-600 dark:text-stone-400">
              {form.apiKeyConfigured ? "Đã cấu hình." : "Chưa cấu hình."} Đặt <code className="mono">ANTHROPIC_API_KEY</code> trong file <code className="mono">.env</code> rồi khởi động lại server.
            </p>
          </div>
          <div>
            <span className="text-stone-500">Thư mục làm việc</span>
            <p className="mono mt-1 break-all text-xs text-stone-600 dark:text-stone-400">{form.workspace}</p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button onClick={() => setSettingsOpen(false)} className="rounded-lg px-3 py-2 text-sm text-stone-500">Hủy</button>
          <button onClick={() => void save()} className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white dark:bg-stone-100 dark:text-stone-900">Lưu</button>
        </div>
      </div>
    </div>
  );
}
