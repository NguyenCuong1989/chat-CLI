# ai-foundry

- Tầng: `01_AI_RESEARCH_AND_DEVELOPMENT`
- Dịch vụ Azure: Microsoft Foundry
- Trạng thái: `PLANNED` (chưa triển khai, chưa có bằng chứng)
- Vai trò: Chỉ là bề mặt agent và model; không thay thế Model Product Factory.

## Tham số

- `account_name`: `"<TODO:foundry_account>"`
- `project_name`: `"<TODO:foundry_project>"`

## Guardrail (theo tài liệu tham chiếu Azure)

- [ ] Managed identity, không có client secret trong code hay cấu hình.
- [ ] Azure Policy: giới hạn region theo allowed-locations, bật mã hóa, chặn public endpoint.
- [ ] Private Endpoint cho dịch vụ dữ liệu; public network access tắt mặc định.
- [ ] Cost Management budget với cảnh báo 50/75/90/100 %.
- [ ] Diagnostic settings gửi log về Log Analytics để lưu và kiểm toán.

## Nguồn chính thức

- learn.microsoft.com/azure — tra cứu dịch vụ Microsoft Foundry trước khi khẳng định bất kỳ tính năng nào.
