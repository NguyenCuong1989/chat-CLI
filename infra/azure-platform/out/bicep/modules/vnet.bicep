// vnet — Virtual Network — tầng 06_IP_COMPLIANCE_AND_SECURITY
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: address_space')
param address_space string = '<TODO:vnet_cidr>'

// TODO: resource Virtual Network — chưa đối chiếu schema, chưa viết thân.
output status string = 'PLANNED'
