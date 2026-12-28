# functions

- Tầng: `02_MODEL_PRODUCT_FACTORY`
- Dịch vụ Azure: Azure Functions
- Trạng thái: `PLANNED` (chưa triển khai, chưa có bằng chứng)
- Vai trò: Xử lý nền cho tầng 02, 04, 08; không chứa logic nghiệp vụ của Model Factory.

## Tham số

- `app_name`: `"<TODO:functions_app>"`

## Guardrail (theo tài liệu tham chiếu Azure)

- [ ] Managed identity, không có client secret trong code hay cấu hình.
- [ ] Azure Policy: giới hạn region theo allowed-locations, bật mã hóa, chặn public endpoint.
- [ ] Private Endpoint cho dịch vụ dữ liệu; public network access tắt mặc định.
- [ ] Cost Management budget với cảnh báo 50/75/90/100 %.
- [ ] Diagnostic settings gửi log về Log Analytics để lưu và kiểm toán.

## Nguồn chính thức

- learn.microsoft.com/azure — tra cứu dịch vụ Azure Functions trước khi khẳng định bất kỳ tính năng nào.
