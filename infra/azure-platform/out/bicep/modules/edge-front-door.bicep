// edge-front-door — Front Door — tầng 05_INFERENCE_AND_RUNTIME_SERVICES
// Trạng thái: PLANNED. Thân resource chưa viết: apiVersion và thuộc tính
// phải đối chiếu tài liệu Microsoft (learn.microsoft.com/azure) khi cài skill.
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: profile')
param profile string = '<TODO:profile>'

// TODO: resource Front Door — viết sau khi đối chiếu tài liệu.
output status string = 'PLANNED'
