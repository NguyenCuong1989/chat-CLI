// budget — Cost Management Budget — tầng 08_AZURE_OPTIONAL_INFRASTRUCTURE
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: amount')
param amount string = '<TODO:monthly_budget>'
@description('Tham số đặc tả: thresholds')
param thresholds array

// TODO: resource Cost Management Budget — chưa đối chiếu schema, chưa viết thân.
output status string = 'PLANNED'
