# rbac

- Tầng: `00_STRATEGY_AND_GOVERNANCE`
- Dịch vụ Azure: RBAC / Managed Identity
- Trạng thái: `PLANNED` (chưa triển khai, chưa có bằng chứng)
- Vai trò: Phân quyền theo chức năng; không gán Owner cho tài khoản dịch vụ.

## Tham số

- `principals`: `"<TODO:principals>"`
- `role`: `"<TODO:least_privilege_role>"`

## Guardrail (theo tài liệu tham chiếu Azure)

- [ ] Managed identity, không có client secret trong code hay cấu hình.
- [ ] Azure Policy: giới hạn region theo allowed-locations, bật mã hóa, chặn public endpoint.
- [ ] Private Endpoint cho dịch vụ dữ liệu; public network access tắt mặc định.
- [ ] Cost Management budget với cảnh báo 50/75/90/100 %.
- [ ] Diagnostic settings gửi log về Log Analytics để lưu và kiểm toán.

## Nguồn chính thức

- learn.microsoft.com/azure — tra cứu dịch vụ RBAC / Managed Identity trước khi khẳng định bất kỳ tính năng nào.
