// event-bus — Service Bus — tầng 02_MODEL_PRODUCT_FACTORY
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: namespace')
param namespace string = '<TODO:servicebus_namespace>'

// TODO: resource Service Bus — chưa đối chiếu schema, chưa viết thân.
output status string = 'PLANNED'
