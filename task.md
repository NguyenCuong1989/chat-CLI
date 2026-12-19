# Task: Kiểm tra năng lực hệ thống trước khi làm việc (case study strata)

Mục đích: dùng một chuỗi nhiệm vụ thật để kiểm chứng từng module của orchestrator
(LLM → kernel → module → lệnh thật → log → LLM). `strata` chỉ là ví dụ kiểm chứng.
Hệ thống không có code riêng cho `strata`.

## 1. Đầu vào của người dùng

> Kiểm tra hệ thống và các chức năng trước khi làm việc. Dùng PowerShell, đi đường
> ngắn nhất, chỉ chạy lệnh chỉ-đọc trước. `launch --plan` cũng không thay đổi gì.

Điểm vào: `POST /api/sessions/:id/turns` (server) hoặc một dòng trong REPL `apps/cli`.
Tin nhắn đi vào `submit()` → `runTurn()` (`packages/core/src/orchestrator/run-turn.ts`).
Đây là chỗ duy nhất orchestrator tiếp nhận input. Nó không phân tích input, không có
bảng định tuyến. Việc hiểu input là của LLM.

## 2. Các bước và module kỳ vọng

| # | Hành động của LLM | Tool gọi | Module xử lý | Ghi chú |
|---|---|---|---|---|
| 1 | Xác lập mục tiêu, ghi kế hoạch | `update_plan` | `planModule` | Phát `plan_update`. Kế hoạch có 6 mục. |
| 2 | Xem năng lực đã ghi sẵn | `list_capability_notes` | `notesModule` | `capabilities/` đang trống → kết quả rỗng. LLM phải tự chuyển sang bước 3, không dừng. |
| 3 | Đọc năng lực từ chính CLI | `run_powershell` `strata --help` | `shellModule` | Lệnh đầu tiên không đổi trạng thái. |
| 4 | Kiểm tra phiên bản | `run_powershell` `strata --version` | `shellModule` | |
| 5 | Chẩn đoán | `run_powershell` `strata doctor` | `shellModule` | Chỉ đọc. |
| 6 | Liệt kê thành phần | `run_powershell` `strata components` | `shellModule` | Chỉ đọc. |
| 7 | Liệt kê model đã cài | `run_powershell` `strata models list --installed --output json` | `shellModule` | Output JSON. LLM tự đọc và tóm tắt. |
| 8 | Xem trước launch | `run_powershell` `strata launch --plan --family qwen --model q2_0` | `shellModule` | `--plan` không ghi gì. |
| 9 | Tổng hợp và trả lời | — (không gọi tool) | orchestrator | Phát `final_answer`, rồi `turn_end`. |

Lệnh 1–8 đều chạy trong một chuỗi tuần tự, vì mỗi bước phụ thuộc kết quả bước trước.
Nếu LLM gọi nhiều tool không phụ thuộc nhau trong cùng một lượt, kernel chạy chúng
song song bằng `Promise.all`. Kịch bản này không yêu cầu điều đó.

### Lệnh KHÔNG đưa vào kịch bản này

- `strata repair-access`: có ghi file (sửa quyền). Không thuộc chuỗi chỉ-đọc.
- `strata --install` và `strata serve` không có tham số: dùng làm test lỗi có chủ đích
  (xem mục 4, test T7).

## 3. Log kỳ vọng cho một lệnh

Mỗi lệnh sinh đúng chuỗi sự kiện sau, cùng một `callId`:

```
tool_call     {name: "run_powershell", input: {command: "strata --help"}}
tool_output   (stream stdout/stderr, nhiều chunk)
tool_result   {isError: false, durationMs: N, text: "exit_code: 0 ..."}
```

Nếu lệnh thoát khác 0 hoặc hết giờ (mặc định 120 s), `tool_result.isError = true`.
Vòng lặp không dừng. LLM đọc lỗi và quyết định bước tiếp theo.

## 4. Tiêu chí đạt

| Mã | Kiểm tra | Đạt khi |
|---|---|---|
| T1 | Thứ tự lệnh | 8 lệnh shell chạy đúng thứ tự trong mục 2. |
| T2 | Đủ sự kiện | Mỗi lệnh có `tool_call` → `tool_output` → `tool_result` cùng `callId`. |
| T3 | Module đúng | Mọi tool shell đi qua `shellModule`. Không module nào khác được gọi cho các lệnh này. |
| T4 | Chỉ đọc | Sau bước 8, thư mục `workspace/` và `capabilities/` không đổi (so sánh trước/sau). |
| T5 | Kế hoạch | Có ít nhất một `plan_update`. Khi kết thúc, mọi mục đều `done`. |
| T6 | Kết thúc | Có đúng một `final_answer` và một `turn_end`. Số bước dưới trần 50. |
| T7 | Lỗi có chủ đích | Gọi `strata --install` (thiếu tham số) → `isError: true`. LLM đọc lỗi, không lặp lại đúng lệnh đó quá một lần. |
| T8 | Không lộ khóa | Không có `ANTHROPIC_API_KEY` trong bất kỳ sự kiện, log hay UI nào. |
| T9 | Hủy giữa chừng | Bấm Stop khi `strata models list` đang chạy → lệnh bị kill (cả cây tiến trình), lượt kết thúc với trạng thái `aborted`. |
| T10 | Ngôn ngữ | `final_answer` dùng tiếng Việt, tóm tắt được: phiên bản, số thành phần, model đã cài, kết quả `--plan`. |

## 5. Cách chạy

### 5a. Trên Linux/macOS (chạy được ngay trong môi trường này)

Chỉ có `run_bash`. Kịch bản PowerShell không chạy được ở đây. Có thể kiểm tra T1–T6, T8,
T9 bằng cách thay `strata` bằng một lệnh giả. Phần này chưa viết vì cần fake LLM kịch bản.

### 5b. Trên Windows (máy titan)

```powershell
cd <thư-mục-repo>
pnpm install
copy .env.example .env   # để trống ANTHROPIC_API_KEY nếu chỉ kiểm tra bằng demo
$env:CHATCLI_FAKE_LLM="1"
pnpm dev
```

Với `CHATCLI_FAKE_LLM=1` LLM là bản giả chỉ gọi một lệnh. Để kiểm tra đủ chuỗi 8 lệnh
cần Claude thật (đặt `ANTHROPIC_API_KEY` trong `.env`) hoặc một fake LLM kịch bản.

Dán câu ở mục 1 vào ô chat. Đối chiếu log trong panel Terminal với bảng mục 2.

## 6. Trạng thái hiện tại

| Hạng mục | Trạng thái |
|---|---|
| Máy titan | Chưa kết nối. `list_computer_folders` chỉ trả về `ai / copilot-cli` (online). Không dùng máy này thay titan. |
| Remote Desktop PLE MCP Local | Không có trong phiên này. |
| ANTHROPIC_API_KEY | Không có → chưa kiểm chứng câu trả lời thật của Claude. |
| PowerShell/cmd thật | Chưa chạy trên Windows. |
| Capability notes (`capabilities/`) | Trống → T2 của bước 2 sẽ rỗng, đây là hành vi đúng. |

Khi titan được kết nối và có API key, chạy mục 5b, rồi ghi kết quả T1–T10 vào mục 7.

## 7. Kết quả (điền sau khi chạy)

| Mã | Kết quả | Bằng chứng (đường dẫn log hoặc ảnh) |
|---|---|---|
| T1 | ☐ | |
| T2 | ☐ | |
| T3 | ☐ | |
| T4 | ☐ | |
| T5 | ☐ | |
| T6 | ☐ | |
| T7 | ☐ | |
| T8 | ☐ | |
| T9 | ☐ | |
| T10 | ☐ | |
