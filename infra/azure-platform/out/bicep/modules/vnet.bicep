// vnet — Virtual Network — tầng 06_IP_COMPLIANCE_AND_SECURITY
// Trạng thái: PLANNED. Thân resource chưa viết: apiVersion và thuộc tính
// phải đối chiếu tài liệu Microsoft (learn.microsoft.com/azure) khi cài skill.
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: address_space')
param address_space string = '<TODO:address_space>'

// TODO: resource Virtual Network — viết sau khi đối chiếu tài liệu.
output status string = 'PLANNED'
