# chat-cli

Mục tiêu: hệ điều phối LLM với CLI, chạy qua kernel và module. Kernel chỉ tra tên tool và gọi module; LLM quyết định bước tiếp theo.

## Harness

Entry point: `chatcli-orchestrator` (`.claude/skills/chatcli-orchestrator/SKILL.md`). Mọi yêu cầu về code chat-cli hoặc vận hành Docker Model Runner đi qua orchestrator trước khi trả lời.

Thành phần:
- Agent: `core-builder`, `reviewer`, `docker-operator` (`.claude/agents/`)
- Skill: `chatcli-json-task`, `chatcli-orchestrator` (`.claude/skills/`)

Luật chung: không commit hay push nếu chưa được yêu cầu; không tạo file test; mọi kiểm chứng bằng JSON task.

## Lịch sử thay đổi harness

| Ngày | Thay đổi | Đối tượng | Lý do |
|---|---|---|---|
| 2026-12-20 | Tạo harness ban đầu | `.claude/agents/*`, `.claude/skills/*`, `CLAUDE.md` | Người dùng duyệt manifest; bổ sung cho module docker_scan |
