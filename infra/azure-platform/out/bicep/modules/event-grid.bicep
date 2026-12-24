// event-grid — Event Grid — tầng 02_MODEL_PRODUCT_FACTORY
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: topic')
param topic string = '<TODO:eventgrid_topic>'

// TODO: resource Event Grid — chưa đối chiếu schema, chưa viết thân.
output status string = 'PLANNED'
