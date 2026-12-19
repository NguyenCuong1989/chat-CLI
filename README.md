# chat-cli

Orchestrator chạy local, nối **Claude** với các CLI trên máy (PowerShell, cmd, bash và mọi công cụ dòng lệnh khác).
Bạn đưa mục tiêu; model tự chọn lệnh, đọc kết quả, rồi quyết định bước tiếp theo cho tới khi xong.

## Cấu trúc

```
packages/core   lõi: kernel nạp module, vòng lặp orchestrator, sự kiện, SQLite, attachment
apps/server     Fastify: REST + SSE, chỉ lắng nghe 127.0.0.1
apps/web        React + Vite + Tailwind: chat, terminal, kế hoạch, ghi chú, cài đặt
apps/cli        REPL dùng cùng lõi
capabilities/   ghi chú .md mô tả CLI (tùy chọn, model đọc khi cần)
```

Kernel không biết tool cụ thể nào. Mỗi module (`packages/core/src/modules/*`) tự khai báo tool của nó bằng schema zod;
danh sách gửi cho model được sinh từ các khai báo đó. Thêm module = thêm một dòng trong `modules/index.ts`.

## Cài đặt

Yêu cầu: Node.js 22.13 trở lên, pnpm 10.

```powershell
corepack enable
pnpm install
copy .env.example .env      # rồi điền ANTHROPIC_API_KEY
pnpm dev                    # server http://127.0.0.1:8787 và web http://127.0.0.1:5173
```

Chạy trong terminal: `pnpm cli`.

Thử giao diện không cần API key: đặt `CHATCLI_FAKE_LLM=1` trước khi chạy server. Chế độ này phát một lệnh shell thật rồi trả lời.

## Cấu hình

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `ANTHROPIC_API_KEY` | (trống) | Khóa API. Chỉ đọc từ `.env`, không hiển thị trên giao diện |
| `AGENT_MODEL` | `claude-sonnet-5-5` | Mô hình mặc định; đổi được trong Cài đặt |
| `PORT` | `8787` | Cổng server |
| `CHATCLI_WORKSPACE` | `workspace/` | Thư mục làm việc mặc định của lệnh |

Dữ liệu (session, tin nhắn, cài đặt) lưu trong `data/app.db`.

## Tool

- **Shell:** `run_powershell`, `run_cmd` (Windows); `run_bash` (Linux/macOS). Trả stdout, stderr, exit code, thời gian. Có timeout và kill cả cây tiến trình khi hủy.
- **Tệp:** `read_file`, `write_file`, `edit_file`, `list_dir`.
- **Kế hoạch:** `update_plan` để model ghi việc con và trạng thái.
- **Ghi chú:** `list_capability_notes`, `read_capability_note`.

## Cảnh báo an toàn

Quyền tool là **không giới hạn**: lệnh shell và ghi tệp chạy không hỏi xác nhận, với quyền của tài khoản đang chạy app.
Model có thể xóa hoặc thay đổi bất kỳ tệp nào mà tài khoản đó truy cập được. Chỉ dùng trên máy bạn tin tưởng, và cân nhắc
chạy trong thư mục làm việc riêng hoặc máy ảo.

## Kiểm tra

```bash
pnpm typecheck
pnpm test        # vitest: vòng lặp, tool, store
```

Test shell PowerShell/cmd không chạy được trên Linux. Cần chạy thử trên Windows.
