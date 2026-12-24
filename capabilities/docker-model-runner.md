# Docker Model Runner (máy điều khiển từ xa)

Mục đích: kiểm tra trạng thái Docker Model Runner trên máy Windows điều khiển từ xa, chỉ để đọc và thẩm định.

## Cách dùng
- Dùng tool `docker_scan` với `check` là một tên trong danh sách. Không truyền lệnh tự do.
- Kiểm tra chỉ đọc: `version`, `info`, `model_version`, `model_status`, `model_list`, `model_ps`, `model_df`.
- `smoke`: chạy một lời chào ngắn bằng model đã có. Cần tham số `model`, và model đó phải có trong kết quả `model_list`. Không pull model mới.
- Kết quả là JSON gồm `check`, `exit_code`, `output`. Nếu `isError` là true, đọc output và báo lại nguyên văn lỗi, không suy diễn.

## Lệnh bị cấm (không có trong tool và không được đề xuất)
- `docker rm`, `docker rmi`, `docker system prune`, `docker volume rm`, `docker network rm`
- `docker model rm`, `docker model purge`, `docker model uninstall-runner`, `docker model reinstall-runner`
- Mọi lệnh làm thay đổi cấu hình, xóa dữ liệu, hoặc mở cổng ra ngoài 127.0.0.1.

## Gateway (nếu được yêu cầu)
- `model-cli gateway` mặc định bind `0.0.0.0`. Luôn truyền `--host 127.0.0.1` và `--port 4000`.
- Không ghi khóa API vào config hay log. Lấy khóa từ biến môi trường.

## Khi thiếu thông tin
- Chưa cấu hình máy điều khiển từ xa: tool `docker_scan` không xuất hiện. Báo BLOCKED và nói rõ cần cấu hình `CHATCLI_MCP_SERVERS` với role `console`.
- Không đoán số liệu. Chỉ báo số từ output thật.
