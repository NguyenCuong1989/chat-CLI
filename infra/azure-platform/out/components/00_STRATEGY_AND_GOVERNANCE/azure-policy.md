# azure-policy

- Tầng: `00_STRATEGY_AND_GOVERNANCE`
- Dịch vụ Azure: Azure Policy
- Trạng thái: `PLANNED` (chưa triển khai, chưa có bằng chứng)
- Vai trò: Chỉ có hiệu lực khi được assign; nếu không có assignment thì không tồn tại.

## Tham số

- `assignment_scope`: `"<TODO:policy_scope>"`
- `allowed_regions`: `["<TODO:primary_region>"]`

## Guardrail (theo tài liệu tham chiếu Azure)

- [ ] Managed identity, không có client secret trong code hay cấu hình.
- [ ] Azure Policy: giới hạn region theo allowed-locations, bật mã hóa, chặn public endpoint.
- [ ] Private Endpoint cho dịch vụ dữ liệu; public network access tắt mặc định.
- [ ] Cost Management budget với cảnh báo 50/75/90/100 %.
- [ ] Diagnostic settings gửi log về Log Analytics để lưu và kiểm toán.

## Nguồn chính thức

- learn.microsoft.com/azure — tra cứu dịch vụ Azure Policy trước khi khẳng định bất kỳ tính năng nào.
