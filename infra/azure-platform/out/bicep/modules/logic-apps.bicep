// logic-apps — Logic Apps — tầng 07_PUBLISHER_AND_COMMERCIAL_OPERATIONS
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: name')
param name string = '<TODO:logic_app>'

// TODO: resource Logic Apps — chưa đối chiếu schema, chưa viết thân.
output status string = 'PLANNED'
