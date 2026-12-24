// ai-foundry — Microsoft Foundry — tầng 01_AI_RESEARCH_AND_DEVELOPMENT
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: account_name')
param account_name string = '<TODO:foundry_account>'
@description('Tham số đặc tả: project_name')
param project_name string = '<TODO:foundry_project>'

// TODO: resource Microsoft Foundry — chưa đối chiếu schema, chưa viết thân.
output status string = 'PLANNED'
