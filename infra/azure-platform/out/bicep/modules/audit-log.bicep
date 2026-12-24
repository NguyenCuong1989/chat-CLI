// audit-log — Log Analytics (audit) — tầng 09_EVIDENCE_QUALITY_AND_EVOLUTION
// Trạng thái: PLANNED. Thân resource chưa viết: apiVersion và thuộc tính
// phải đối chiếu tài liệu Microsoft (learn.microsoft.com/azure) khi cài skill.
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: workspace_name')
param workspace_name string = '<TODO:workspace_name>'

// TODO: resource Log Analytics (audit) — viết sau khi đối chiếu tài liệu.
output status string = 'PLANNED'
