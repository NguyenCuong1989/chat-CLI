// agent-runtime — Container Apps — tầng 03_AI_AGENT_PRODUCT_FACTORY
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: environment')
param environment string = '<TODO:aca_environment>'
@description('Tham số đặc tả: app_name')
param app_name string = '<TODO:agent_app>'

// TODO: resource Container Apps — chưa đối chiếu schema, chưa viết thân.
output status string = 'PLANNED'
