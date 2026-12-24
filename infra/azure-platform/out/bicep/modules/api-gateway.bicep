// api-gateway — API Management — tầng 03_AI_AGENT_PRODUCT_FACTORY
// Trạng thái: PLANNED. Thân resource chưa viết: apiVersion và thuộc tính
// phải đối chiếu tài liệu Microsoft (learn.microsoft.com/azure) khi cài skill.
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: name')
param name string = '<TODO:name>'
@description('Tham số đặc tả: publisher_email')
param publisher_email string = '<TODO:publisher_email>'

// TODO: resource API Management — viết sau khi đối chiếu tài liệu.
output status string = 'PLANNED'
