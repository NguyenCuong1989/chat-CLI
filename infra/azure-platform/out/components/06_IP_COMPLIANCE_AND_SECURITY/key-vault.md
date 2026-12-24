# key-vault

- Tầng: `06_IP_COMPLIANCE_AND_SECURITY`
- Dịch vụ Azure: Key Vault
- Trạng thái: `PLANNED` (chưa triển khai, chưa có bằng chứng)
- Vai trò: Lưu secret, key, certificate; purge protection bật.

## Tham số

- `name`: `"<TODO:keyvault_name>"`
- `purge_protection`: `true`

## Guardrail (theo tài liệu tham chiếu Azure)

- [ ] Managed identity, không có client secret trong code hay cấu hình.
- [ ] Azure Policy: giới hạn region theo allowed-locations, bật mã hóa, chặn public endpoint.
- [ ] Private Endpoint cho dịch vụ dữ liệu; public network access tắt mặc định.
- [ ] Cost Management budget với cảnh báo 50/75/90/100 %.
- [ ] Diagnostic settings gửi log về Log Analytics để lưu và kiểm toán.

## Nguồn chính thức

- learn.microsoft.com/azure — tra cứu dịch vụ Key Vault trước khi khẳng định bất kỳ tính năng nào.
