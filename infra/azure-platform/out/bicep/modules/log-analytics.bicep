// log-analytics — Log Analytics — tầng 08_AZURE_OPTIONAL_INFRASTRUCTURE
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: workspace_name')
param workspace_name string = '<TODO:law_name>'
@description('Tham số đặc tả: retention_days')
param retention_days string = '<TODO:law_retention>'

// TODO: resource Log Analytics — chưa đối chiếu schema, chưa viết thân.
output status string = 'PLANNED'
