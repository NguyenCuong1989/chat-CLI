---
name: chatcli-json-task
description: Viết và chạy một JSON task cho chat-cli để kiểm chứng thay đổi. Dùng khi cần chạy thử pipeline, kiểm tra một tool, hoặc xác nhận kết quả trước khi báo đạt. Kích hoạt khi người dùng nói "chạy task", "kiểm chứng", "JSON task", hoặc "chạy thử".
---

# JSON task cho chat-cli

Chat-cli nhận một chuỗi JSON dạng `{"steps":[{"name":"<tool>","input":{...}}]}` làm nội dung của turn. Orchestrator chạy từng bước qua kernel, không gọi LLM, rồi phát `final_answer`.

## Cách chạy
1. Đảm bảo server đang chạy: `curl -s http://127.0.0.1:8787/api/health`. Nếu không, chạy `source bin/activate && chatcli-up`.
2. Tạo phiên: `POST /api/sessions`, lấy `id`.
3. Gửi task: `POST /api/sessions/<id>/turns` với body là JSON task (thêm trường `text` bằng chuỗi JSON nếu server yêu cầu, xem `apps/server/src/routes/sessions.ts`).
4. Đọc lại: `GET /api/sessions/<id>`. Đếm `tool_use`, `tool_result` có `is_error`, và đọc `final_answer`.

## Đọc kết quả
- Báo số tool_call và số lỗi đúng như trace. Không báo "đạt" khi còn lỗi.
- Lệnh chỉ đọc không cần xác nhận. Lệnh ghi phải có trong task.

## Không làm
- Không viết script driver ngoài. Mọi lệnh đi qua JSON task.
- Không tạo file test.
