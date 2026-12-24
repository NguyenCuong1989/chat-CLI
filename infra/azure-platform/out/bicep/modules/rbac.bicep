// rbac — RBAC / Managed Identity — tầng 00_STRATEGY_AND_GOVERNANCE
// Trạng thái: PLANNED. Thân resource chưa viết: apiVersion và thuộc tính
// phải đối chiếu tài liệu Microsoft (learn.microsoft.com/azure) khi cài skill.
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: principals')
param principals string = '<TODO:principals>'
@description('Tham số đặc tả: role')
param role string = '<TODO:role>'

// TODO: resource RBAC / Managed Identity — viết sau khi đối chiếu tài liệu.
output status string = 'PLANNED'
