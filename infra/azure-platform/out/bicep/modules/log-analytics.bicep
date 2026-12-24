// log-analytics — Log Analytics — tầng 08_AZURE_OPTIONAL_INFRASTRUCTURE
// Trạng thái: PLANNED. Thân resource chưa viết: apiVersion và thuộc tính
// phải đối chiếu tài liệu Microsoft (learn.microsoft.com/azure) khi cài skill.
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: workspace_name')
param workspace_name string = '<TODO:workspace_name>'
@description('Tham số đặc tả: retention_days')
param retention_days string = '<TODO:retention_days>'

// TODO: resource Log Analytics — viết sau khi đối chiếu tài liệu.
output status string = 'PLANNED'
