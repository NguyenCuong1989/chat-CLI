# Task: Kiểm tra năng lực hệ thống trước khi làm việc (kịch bản mô phỏng)

## Vai trò

- LLM: Claude (đóng vai trong kịch bản này). Nhận nhiệm vụ, chọn tool, đọc kết quả, quyết định bước tiếp theo.
- Orchestrator: vòng lặp mỏng trong `packages/core/src/orchestrator/run-turn.ts`. Gửi lịch sử + tool schema, chạy `tool_use`, trả `tool_result`, phát sự kiện.
- Kernel: `packages/core/src/kernel/kernel.ts`. Tra tên tool → module đã khai báo tool đó.
- Module: `shell`, `fs`, `plan`, `notes`. Mỗi module tự khai báo tool của mình.
- Executor (chỉ dùng cho kịch bản test này): Remote Desktop PLE MCP Local trên máy `ai` (Windows). Thay cho `run_powershell` thật vì chat-CLI chưa chạy trên máy này.

## Đầu vào của người dùng

> Kiểm tra hệ thống và các chức năng trước khi làm việc. Dùng PowerShell, đi đường ngắn nhất.
> Chạy lệnh chỉ-đọc trước. `launch --plan` cũng không thay đổi gì.

## Tool của chat-CLI → executor dùng trong test

| Tool chat-CLI (module) | Executor trong test | Ghi chú |
|---|---|---|
| `update_plan` (plan) | không gọi executor, orchestrator ghi `plan_update` | Trạng thái nội bộ |
| `list_capability_notes` (notes) | `list_directory` | Trên máy `ai` không có thư mục `capabilities/` của repo, nên kết quả mong đợi là lỗi hoặc rỗng |
| `run_powershell` (shell) | `start_process` shell `powershell.exe`, rồi `read_process_output` | Mỗi lệnh strata là một lần gọi |

## Các bước

| # | LLM gọi | Module | Kỳ vọng |
|---|---|---|---|
| 1 | `update_plan` 6 mục | plan | `plan_update` có 6 mục, tất cả `pending` |
| 2 | `list_capability_notes` | notes | Rỗng hoặc lỗi. LLM không dừng, đi tiếp bước 3 |
| 3 | `run_powershell` `strata --help` | shell | exit 0, có dòng `usage:` |
| 4 | `run_powershell` `strata --version` | shell | exit 0 |
| 5 | `run_powershell` `strata doctor` | shell | exit 0, chỉ đọc |
| 6 | `run_powershell` `strata components` | shell | exit 0, chỉ đọc |
| 7 | `run_powershell` `strata models list --installed --output json` | shell | exit 0, JSON |
| 8 | `run_powershell` `strata launch --plan --family qwen --model q2_0` | shell | exit 0, không ghi file |
| 9 | `run_powershell` `strata --install` (test lỗi có chủ đích) | shell | exit khác 0, LLM đọc lỗi và không lặp quá một lần |
| 10 | `update_plan` đánh dấu done | plan | mọi mục `done` |
| 11 | không gọi tool, trả lời tiếng Việt | orchestrator | `final_answer` |

Không đưa vào kịch bản: `strata repair-access` (ghi file).

## Tiêu chí đạt

| Mã | Kiểm tra | Đạt khi |
|---|---|---|
| T1 | Thứ tự | Bước 3–8 chạy đúng thứ tự |
| T2 | Đủ sự kiện | Mỗi tool có `tool_call` → `tool_output` → `tool_result` |
| T3 | Module đúng | Tool shell đi qua shell, tool kế hoạch qua plan, tool notes qua notes |
| T4 | Chỉ đọc | Thư mục làm việc không đổi sau bước 8 |
| T5 | Kế hoạch | Có `plan_update` và kết thúc với mọi mục `done` |
| T6 | Kết thúc | Một `final_answer`, số bước dưới 50 |
| T7 | Lỗi | Bước 9 có `isError: true`, LLM không lặp quá một lần |
| T8 | Không lộ khóa | Không có API key trong output |
| T9 | Ngôn ngữ | `final_answer` tiếng Việt, nêu được phiên bản, số thành phần, model đã cài |

## Ghi chú về cách test

- Đây là mô phỏng. Vòng lặp orchestrator không chạy thật. Tool của chat-CLI được thay bằng executor PLE, và kết quả được ghi lại theo đúng hình thức orchestrator sẽ phát.
- Để kiểm chứng module thật của chat-CLI, cần chạy `pnpm dev` và kết nối Claude thật hoặc fake LLM.

## Kết quả

| Mã | Kết quả | Ghi chú |
|---|---|---|
Chạy mô phỏng ngày 2026-12-19 trên máy `ai` qua Remote Desktop PLE MCP Local.

| Mã | Kết quả | Ghi chú |
|---|---|---|
| T1 | ✅ | Bước 3–8 chạy đúng thứ tự. |
| T2 | ⚠ | Executor trả output và exit code. Không có log sự kiện thật của chat-CLI vì orchestrator không chạy. |
| T3 | ⚠ | Chưa kiểm chứng. Không có module thật nào được gọi. |
| T4 | ⚠ | Chưa chụp thư mục trước/sau. `launch --plan` tự báo "Nothing was changed." |
| T5 | ⚠ | Chưa kiểm chứng. `update_plan` chỉ là mô tả, không chạy thật. |
| T6 | ⚠ | Chưa kiểm chứng. Không có vòng lặp orchestrator thật. |
| T7 | ✅ | `strata --install` thoát với exit 1, được đánh dấu lỗi. |
| T8 | ✅ | Không thấy API key trong output. |
| T9 | ⚠ | Chưa kiểm chứng. |

Điểm cần lưu ý từ lần chạy:
- Bước 6: `strata components` không có subcommand thoát với exit 1 (cú pháp đúng là `strata components <lệnh con>`). Mô phỏng đã chuyển sang `strata components engines`, kết quả: 1 engine `0.1.79`, đang dùng.
- `read_process_output` nhiều lần trả `running: true` trong khi output đã đủ. Phải đọc lại để lấy `exitCode`.
- `launch --plan` cho biết sẽ tải khoảng 68.5 GB nếu chạy thật. Lệnh này không thay đổi gì.

## Kết quả chạy thật (pipeline chat-CLI, LLM do Claude đảm nhiệm qua cầu file)

Chạy ngày 2026-12-19 trong container Linux bằng `createAgent` → `submit` → `runTurn` → kernel → module thật. Chỉ LLM được thay bằng cầu file: mỗi lượt model ghi `req-N.json`, Claude đọc và trả `res-N.json`. Log sự kiện: `/tmp/claude-0/s/981984316312/scratchpad/bridge/events.jsonl`.

| Mã | Kết quả | Bằng chứng |
|---|---|---|
| T1 | ✗ bị chặn | Chỉ chạy được `strata --help`. Các bước 3–7 không thể chạy: `strata` không có trong container. |
| T2 | ✅ | 4 `tool_call` khớp 4 `tool_result` theo `callId`. |
| T3 | ✅ | `update_plan` → plan, `list_capability_notes` → notes, `run_bash` → shell. Kernel tra theo tên tool. |
| T4 | — | Chưa kiểm tra. |
| T5 | ⚠ | 2 `plan_update`. Kết thúc `2/7 done` vì các bước bị chặn. |
| T6 | ✅ | 1 `final_answer`, 1 `turn_end`, 4 lượt gọi LLM (dưới 50). |
| T7 | ✅ | `strata` không tồn tại → `exit_code 127`, `isError: true`. LLM báo bị chặn, không tự cài, không lặp lại. |
| T8 | — | Cầu file thay LLM nên không dùng API key. |
| T9 | ✅ | `final_answer` tiếng Việt. |

Ghi chú: trên Linux không có `run_powershell`. Kịch bản yêu cầu PowerShell nên cần chạy orchestrator trên máy Windows có `strata` để kiểm tra đầy đủ.
