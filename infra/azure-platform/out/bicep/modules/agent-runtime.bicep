// agent-runtime — Container Apps — tầng 03_AI_AGENT_PRODUCT_FACTORY
// Trạng thái: PLANNED. Thân resource chưa viết: apiVersion và thuộc tính
// phải đối chiếu tài liệu Microsoft (learn.microsoft.com/azure) khi cài skill.
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: environment')
param environment string = '<TODO:environment>'
@description('Tham số đặc tả: app_name')
param app_name string = '<TODO:app_name>'

// TODO: resource Container Apps — viết sau khi đối chiếu tài liệu.
output status string = 'PLANNED'
