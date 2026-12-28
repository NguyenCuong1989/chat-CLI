# Bảng tham số Azure — điền và lưu

> Mục đích: gom các thông số cá nhân cần cho Azure Skills (plugin Microsoft) để bạn điền, đổi và lưu.
> Trạng thái: **chưa cài** Azure Skills (kiểm tra ngày 2026-12-24 bằng ListPlugins: rỗng). Cài bằng thẻ trong cuộc trò chuyện.
> Quy ước: không ghi mật khẩu, khóa truy cập hay token vào file này. Secret đi qua Azure Key Vault hoặc đăng nhập tương tác.

## 1. Tài khoản và phạm vi

| Tham số | Giá trị | Ghi chú |
|---|---|---|
| Tenant ID | `<điền>` | Entra ID |
| Subscription ID | `<điền>` | Đăng ký dùng để triển khai |
| Subscription name | `<điền>` | |
| Tài khoản đăng nhập (UPN) | `<điền>` | Dùng `az login` |
| Vai trò được cấp | `<điền>` | Không dùng Owner cho tài khoản dịch vụ |

## 2. Vị trí và quản trị

| Tham số | Giá trị | Ghi chú |
|---|---|---|
| Region chính | `<ví dụ: southeastasia>` | Chọn theo độ trễ và quy định dữ liệu |
| Region dự phòng | `<điền hoặc để trống>` | |
| Resource group (môi trường dev) | `<điền>` | Tách theo môi trường |
| Tag bắt buộc | `owner`, `env`, `project` | Điền giá trị |

## 3. Chi phí

| Tham số | Giá trị | Ghi chú |
|---|---|---|
| Ngân sách hàng tháng | `<điền, đơn vị VND hoặc USD>` | |
| Ngưỡng cảnh báo | 50 %, 75 %, 90 %, 100 % | Theo nguyên tắc cost controls |
| Email nhận cảnh báo | `<điền>` | |

## 4. Mạng và truy cập

| Tham số | Giá trị | Ghi chú |
|---|---|---|
| Hướng kết nối với Titan | `<điền: chỉ cloud, hay cả hai chiều>` | Titan nằm ngoài Azure |
| Có dùng VPN hoặc Private Endpoint không | `<điền: không / có>` | Mặc định: không, theo tài liệu tầng 08 |
| Egress ước tính | `<điền>` | |

## 5. Dữ liệu và bảo mật

| Tham số | Giá trị | Ghi chú |
|---|---|---|
| Vault | `<tên Key Vault>` | Lưu secret |
| Storage account | `<tên>` | Lưu model artifacts và backup |
| Chính sách lưu giữ | `<số ngày>` | |
| Mức phân loại dữ liệu | `<public / internal / confidential / regulated>` | |

## 6. Quan sát

| Tham số | Giá trị | Ghi chú |
|---|---|---|
| Log Analytics workspace | `<tên>` | |
| Retention log | `<số ngày>` | |
| Kênh cảnh báo | `<email hoặc webhook>` | |

## 7. Trạng thái triển khai

| Hạng mục | Trạng thái |
|---|---|
| Azure Skills đã cài | PENDING (bạn bấm cài trên thẻ) |
| Đăng nhập `az login` | PENDING |
| Điền bảng trên | PENDING (bạn) |
| Tạo resource group đầu tiên | PENDING |
| Đặt cảnh báo ngân sách | PENDING |
