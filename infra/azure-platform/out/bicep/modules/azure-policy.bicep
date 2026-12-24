// azure-policy — Azure Policy — tầng 00_STRATEGY_AND_GOVERNANCE
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: assignment_scope')
param assignment_scope string = '<TODO:policy_scope>'
@description('Tham số đặc tả: allowed_regions')
param allowed_regions array

// TODO: resource Azure Policy — chưa đối chiếu schema, chưa viết thân.
output status string = 'PLANNED'
