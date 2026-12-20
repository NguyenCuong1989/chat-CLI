# Docker Model Runner — báo cáo (STATUS: BLOCKED)

## 1. Hiện trạng máy (đã chạy)
- Cài Docker Engine 29.10.2 và plugin `docker model` v1.2.10 từ apt repo chính thức của Docker (`evidence/commands.log`).
- `dockerd` chạy không systemd (`evidence/dockerd.log`). `docker info` có plugin model.
- Model Runner chạy: `docker model status` → llama.cpp: Running. Các backend mlx/sglang/vllm: Not Installed.
- Endpoint runner: `http://127.0.0.1:12434/engines/v1/models` → HTTP 200, `data: []`.
- Model đã pull: không có (`docker model list` rỗng; `docker model ps` rỗng).
- Disk: Models 42.00B, Inference engine 101.77MB (`docker model df`).
- Máy: CPU 4 nhân, RAM 15 GB, không GPU, đĩa trống 58 GB.

## 2. Bảng model
Không có model nào đã pull, nên không lập được bảng SIZE/CONTEXT/QUANT từ `inspect`/`show`.
Ứng viên classifier đã xác định qua `docker model search 270m` (chưa pull):
- `hf.co/ggml-org/gemma-3-270m-it-GGUF` — llama.cpp, 291.55MB, 11.0K downloads. Phù hợp classifier, chưa test.

## 3. Benchmark tokens/s theo concurrency
CHƯA CÓ. Không có model để chạy `docker model bench`. Xem bench.md.

## 4. Gateway routing / auth / fallback
CHƯA CÓ. `docker model gateway` báo: "gateway is not available in this build; rebuild with 'make build-cli'". Plugin apt v1.2.10 không có lệnh gateway. Không có source để build lại (GitHub bị chặn). Xem gateway-test.md.

## 5. Rủi ro bảo mật
- Runner nghe trên 127.0.0.1:12434 (host). Không mở 0.0.0.0.
- Không có gateway nên chưa có auth để kiểm chứng.
- `docker model launch --dry-run` in ra key placeholder mặc định của runner. Không dùng làm secret thật.
- CORS: chưa kiểm chứng.

## 6. Blocker
1. Container model-runner không tới được proxy sandbox (`127.0.0.1:40291` là loopback của host, không với tới từ container). Pull từ Hugging Face và Docker Hub đều thất bại (`proxyconnect ... connection refused`). Không mở proxy ra mạng bridge vì sẽ phơi proxy sandbox ra ngoài.
2. Plugin apt không có `gateway`. Cần build từ source hoặc bản có gateway.

## 7. Lệnh tái lập
Xem commands.log. Tóm tắt: thêm repo apt của Docker, `apt-get install docker-ce docker-ce-cli containerd.io docker-model-plugin`, `dockerd` (setsid), `docker model status`.

## 8. Việc cần human duyệt
- Cho phép container model-runner đi qua proxy sandbox (cần thay đổi mạng/proxy). Hoặc cung cấp một đường pull model khác.
- Cung cấp bản plugin có gateway (build từ source hoặc artifact).
- Sau đó mới pull `ggml-org/gemma-3-270m-it-GGUF` (classifier) và chọn main local.
