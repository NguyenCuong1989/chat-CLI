# Kiểm tra năng lực theo tài liệu tham chiếu Azure

Kiểm tra trên đặc tả, không chứng minh đã triển khai.

## C1_identity_access — PASS
- Identity và truy cập: managed identity, RBAC theo chức năng, không secret
- Ngoài phạm vi đặc tả (thủ công): Conditional Access và PIM ở cấp tenant, ngoài đặc tả này

## C2_policy_landing_zone — PASS
- Azure Policy là guardrail thực thi
- Ngoài phạm vi đặc tả (thủ công): Landing zone CAF là quyết định tổ chức

## C3_data_boundaries — PASS
- Ranh giới dữ liệu: khóa quản lý, private endpoint, phân loại

## C4_residency — PASS
- Cư trú dữ liệu: region bị ràng buộc bằng policy

## C5_cost_controls — PASS
- Kiểm soát chi phí: budget với cảnh báo 50/75/90/100 %

## C6_network_egress — PASS
- Mạng và egress: mạng riêng, cổng vào có kiểm soát

## C7_observability — PASS
- Quan sát: log trung tâm, cảnh báo, audit

## C8_adversarial_gate — PASS
- Adversarial gate: chặn các lỗi phổ biến trong đặc tả
