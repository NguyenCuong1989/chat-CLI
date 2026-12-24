// edge-front-door — Front Door — tầng 05_INFERENCE_AND_RUNTIME_SERVICES
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: profile')
param profile string = '<TODO:frontdoor_profile>'

// TODO: resource Front Door — chưa đối chiếu schema, chưa viết thân.
output status string = 'PLANNED'
