// aml-workspace — Azure Machine Learning — tầng 01_AI_RESEARCH_AND_DEVELOPMENT
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: workspace_name')
param workspace_name string = '<TODO:aml_workspace>'

// TODO: resource Azure Machine Learning — chưa đối chiếu schema, chưa viết thân.
output status string = 'PLANNED'
