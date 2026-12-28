// functions — Azure Functions — tầng 02_MODEL_PRODUCT_FACTORY
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: app_name')
param app_name string = '<TODO:functions_app>'

// TODO: resource Azure Functions — chưa đối chiếu schema, chưa viết thân.
output status string = 'PLANNED'
