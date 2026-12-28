# edge-front-door

- Tầng: `05_INFERENCE_AND_RUNTIME_SERVICES`
- Dịch vụ Azure: Front Door
- Trạng thái: `PLANNED` (chưa triển khai, chưa có bằng chứng)
- Vai trò: Ingress toàn cầu; WAF bật; chỉ mở khi có nhu cầu truy cập ngoài LAN.

## Tham số

- `profile`: `"<TODO:frontdoor_profile>"`

## Guardrail (theo tài liệu tham chiếu Azure)

- [ ] Managed identity, không có client secret trong code hay cấu hình.
- [ ] Azure Policy: giới hạn region theo allowed-locations, bật mã hóa, chặn public endpoint.
- [ ] Private Endpoint cho dịch vụ dữ liệu; public network access tắt mặc định.
- [ ] Cost Management budget với cảnh báo 50/75/90/100 %.
- [ ] Diagnostic settings gửi log về Log Analytics để lưu và kiểm toán.

## Nguồn chính thức

- learn.microsoft.com/azure — tra cứu dịch vụ Front Door trước khi khẳng định bất kỳ tính năng nào.
