// monitor-alerts — Azure Monitor — tầng 08_AZURE_OPTIONAL_INFRASTRUCTURE
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: action_group')
param action_group string = '<TODO:action_group>'

// TODO: resource Azure Monitor — chưa đối chiếu schema, chưa viết thân.
output status string = 'PLANNED'
