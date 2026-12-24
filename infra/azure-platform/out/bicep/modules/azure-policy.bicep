// azure-policy — Azure Policy — tầng 00_STRATEGY_AND_GOVERNANCE
// Trạng thái: PLANNED. Thân resource chưa viết: apiVersion và thuộc tính
// phải đối chiếu tài liệu Microsoft (learn.microsoft.com/azure) khi cài skill.
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: assignment_scope')
param assignment_scope string = '<TODO:assignment_scope>'
@description('Tham số đặc tả: allowed_regions')
param allowed_regions string = '<TODO:allowed_regions>'

// TODO: resource Azure Policy — viết sau khi đối chiếu tài liệu.
output status string = 'PLANNED'
