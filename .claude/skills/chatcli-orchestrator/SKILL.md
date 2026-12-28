---
name: chatcli-orchestrator
description: Điều phối công việc trên repo chat-cli. Entry point cho mọi yêu cầu về code chat-cli, module, orchestrator, UI, hoặc vận hành Docker Model Runner. Gọi trước khi trả lời bất kỳ yêu cầu nào liên quan đến chat-cli. Kích hoạt khi người dùng nói "sửa", "thêm tool", "chạy lại", "cập nhật", "kiểm tra Docker", "review", hoặc "đổi module".
---

# Điều phối chat-cli

Đây là entry point cho repo chat-cli. Mỗi yêu cầu đi qua các bước sau.

## Phase 0: Phân loại
- Câu hỏi thuần kiến thức không sửa file: trả lời trực tiếp, dừng ở đây.
- Yêu cầu sửa code: sang Phase 1.
- Yêu cầu vận hành Docker: giao docker-operator, rồi dừng khi nhận JSON.

## Phase 1: Xây dựng
Giao core-builder với file và phạm vi cụ thể. Done khi typecheck của package liên quan pass.

## Phase 2: Review
Giao reviewer với diff của Phase 1. Done khi có danh sách phát hiện đã xác minh. Nếu có phát hiện nghiêm trọng, quay lại Phase 1 một lần.

## Phase 3: Kiểm chứng
Dùng chatcli-json-task để chạy JSON task. Done khi có trace thật. Không báo đạt nếu thiếu trace.

## Quy tắc chung
- Không commit hay push nếu người dùng chưa yêu cầu rõ.
- Không tạo file test.
- Không báo số liệu không có nguồn.
- Phiên bản đầu của harness không chạy bước tìm công cụ, và không cài công cụ mới.
