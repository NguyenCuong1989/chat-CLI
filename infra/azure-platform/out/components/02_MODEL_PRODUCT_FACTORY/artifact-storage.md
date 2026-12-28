# artifact-storage

- Tầng: `02_MODEL_PRODUCT_FACTORY`
- Dịch vụ Azure: Storage Account (Blob, immutable)
- Trạng thái: `PLANNED` (chưa triển khai, chưa có bằng chứng)
- Vai trò: Bật immutable blob và versioning cho artifact và bằng chứng.

## Tham số

- `account_name`: `"<TODO:storage_account>"`
- `immutability_days`: `"<TODO:retention_days>"`

## Guardrail (theo tài liệu tham chiếu Azure)

- [ ] Managed identity, không có client secret trong code hay cấu hình.
- [ ] Azure Policy: giới hạn region theo allowed-locations, bật mã hóa, chặn public endpoint.
- [ ] Private Endpoint cho dịch vụ dữ liệu; public network access tắt mặc định.
- [ ] Cost Management budget với cảnh báo 50/75/90/100 %.
- [ ] Diagnostic settings gửi log về Log Analytics để lưu và kiểm toán.

## Nguồn chính thức

- learn.microsoft.com/azure — tra cứu dịch vụ Storage Account (Blob, immutable) trước khi khẳng định bất kỳ tính năng nào.
