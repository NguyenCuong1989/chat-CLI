# api-gateway

- Tầng: `03_AI_AGENT_PRODUCT_FACTORY`
- Dịch vụ Azure: API Management
- Trạng thái: `PLANNED` (chưa triển khai, chưa có bằng chứng)
- Vai trò: Điểm vào của client; policy xác thực và giới hạn tốc độ.

## Tham số

- `name`: `"<TODO:apim_name>"`
- `publisher_email`: `"<TODO:alert_email>"`

## Guardrail (theo tài liệu tham chiếu Azure)

- [ ] Managed identity, không có client secret trong code hay cấu hình.
- [ ] Azure Policy: giới hạn region theo allowed-locations, bật mã hóa, chặn public endpoint.
- [ ] Private Endpoint cho dịch vụ dữ liệu; public network access tắt mặc định.
- [ ] Cost Management budget với cảnh báo 50/75/90/100 %.
- [ ] Diagnostic settings gửi log về Log Analytics để lưu và kiểm toán.

## Nguồn chính thức

- learn.microsoft.com/azure — tra cứu dịch vụ API Management trước khi khẳng định bất kỳ tính năng nào.
