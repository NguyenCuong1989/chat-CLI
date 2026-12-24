// audit-log — Log Analytics (audit) — tầng 09_EVIDENCE_QUALITY_AND_EVOLUTION
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: workspace_name')
param workspace_name string = '<TODO:law_name>'

// TODO: resource Log Analytics (audit) — chưa đối chiếu schema, chưa viết thân.
output status string = 'PLANNED'
