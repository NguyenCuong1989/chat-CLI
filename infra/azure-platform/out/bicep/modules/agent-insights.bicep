// agent-insights — Application Insights — tầng 03_AI_AGENT_PRODUCT_FACTORY
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: name')
param name string = '<TODO:appinsights_name>'

// TODO: resource Application Insights — chưa đối chiếu schema, chưa viết thân.
output status string = 'PLANNED'
