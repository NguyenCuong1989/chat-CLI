# Gateway test — CHƯA CHẠY (blocker)
- Lệnh: `docker model gateway --help` (có). `docker model gateway --config ... --host 127.0.0.1 --port 4000` → "gateway is not available in this build".
- Endpoint: chưa có. Auth: chưa kiểm chứng. Route và fallback: chưa kiểm chứng.
- Đã có: runner endpoint `127.0.0.1:12434/engines/v1/models` → 200 (không auth, chỉ trên localhost). Đây là runner, không phải gateway.
- Rủi ro: runner không có auth. Phải có gateway mới có auth.
