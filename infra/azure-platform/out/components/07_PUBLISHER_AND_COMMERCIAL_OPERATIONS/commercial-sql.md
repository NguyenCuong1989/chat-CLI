# commercial-sql

- Tầng: `07_PUBLISHER_AND_COMMERCIAL_OPERATIONS`
- Dịch vụ Azure: Azure SQL Database
- Trạng thái: `PLANNED` (chưa triển khai, chưa có bằng chứng)
- Vai trò: Dữ liệu giao dịch và quản trị; CMK nếu dữ liệu được phân loại confidential trở lên.

## Tham số

- `server`: `"<TODO:sql_server>"`
- `database`: `"<TODO:sql_db>"`

## Guardrail (theo tài liệu tham chiếu Azure)

- [ ] Managed identity, không có client secret trong code hay cấu hình.
- [ ] Azure Policy: giới hạn region theo allowed-locations, bật mã hóa, chặn public endpoint.
- [ ] Private Endpoint cho dịch vụ dữ liệu; public network access tắt mặc định.
- [ ] Cost Management budget với cảnh báo 50/75/90/100 %.
- [ ] Diagnostic settings gửi log về Log Analytics để lưu và kiểm toán.

## Nguồn chính thức

- learn.microsoft.com/azure — tra cứu dịch vụ Azure SQL Database trước khi khẳng định bất kỳ tính năng nào.
