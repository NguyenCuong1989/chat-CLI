// api-gateway — API Management — tầng 03_AI_AGENT_PRODUCT_FACTORY
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: name')
param name string = '<TODO:apim_name>'
@description('Tham số đặc tả: publisher_email')
param publisher_email string = '<TODO:alert_email>'

// TODO: resource API Management — chưa đối chiếu schema, chưa viết thân.
output status string = 'PLANNED'
