// control-portal — App Service — tầng 03_AI_AGENT_PRODUCT_FACTORY
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: plan')
param plan string = '<TODO:app_service_plan>'
@description('Tham số đặc tả: app_name')
param app_name string = '<TODO:control_app>'

// TODO: resource App Service — chưa đối chiếu schema, chưa viết thân.
output status string = 'PLANNED'
