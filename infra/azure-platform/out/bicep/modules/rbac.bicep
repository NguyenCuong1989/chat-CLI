// rbac — RBAC / Managed Identity — tầng 00_STRATEGY_AND_GOVERNANCE
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: principals')
param principals string = '<TODO:principals>'
@description('Tham số đặc tả: role')
param role string = '<TODO:least_privilege_role>'

// TODO: resource RBAC / Managed Identity — chưa đối chiếu schema, chưa viết thân.
output status string = 'PLANNED'
