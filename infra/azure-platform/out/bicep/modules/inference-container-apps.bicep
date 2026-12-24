// inference-container-apps — Container Apps — tầng 05_INFERENCE_AND_RUNTIME_SERVICES
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: app_name')
param app_name string = '<TODO:inference_app>'

// TODO: resource Container Apps — chưa đối chiếu schema, chưa viết thân.
output status string = 'PLANNED'
