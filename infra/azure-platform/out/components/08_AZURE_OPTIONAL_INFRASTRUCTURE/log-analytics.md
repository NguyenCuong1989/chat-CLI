# log-analytics

- Tầng: `08_AZURE_OPTIONAL_INFRASTRUCTURE`
- Dịch vụ Azure: Log Analytics
- Trạng thái: `PLANNED` (chưa triển khai, chưa có bằng chứng)
- Vai trò: Retention theo quy định dữ liệu; là nơi gom log trung tâm.

## Tham số

- `workspace_name`: `"<TODO:law_name>"`
- `retention_days`: `"<TODO:law_retention>"`

## Guardrail (theo tài liệu tham chiếu Azure)

- [ ] Managed identity, không có client secret trong code hay cấu hình.
- [ ] Azure Policy: giới hạn region theo allowed-locations, bật mã hóa, chặn public endpoint.
- [ ] Private Endpoint cho dịch vụ dữ liệu; public network access tắt mặc định.
- [ ] Cost Management budget với cảnh báo 50/75/90/100 %.
- [ ] Diagnostic settings gửi log về Log Analytics để lưu và kiểm toán.

## Nguồn chính thức

- learn.microsoft.com/azure — tra cứu dịch vụ Log Analytics trước khi khẳng định bất kỳ tính năng nào.
