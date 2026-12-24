// aml-workspace — Azure Machine Learning — tầng 01_AI_RESEARCH_AND_DEVELOPMENT
// Trạng thái: PLANNED. Thân resource chưa viết: apiVersion và thuộc tính
// phải đối chiếu tài liệu Microsoft (learn.microsoft.com/azure) khi cài skill.
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: workspace_name')
param workspace_name string = '<TODO:workspace_name>'

// TODO: resource Azure Machine Learning — viết sau khi đối chiếu tài liệu.
output status string = 'PLANNED'
