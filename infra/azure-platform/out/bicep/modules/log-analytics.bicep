// log-analytics — Log Analytics — tầng 08_AZURE_OPTIONAL_INFRASTRUCTURE
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: workspace_name')
param workspace_name string = '<TODO:law_name>'
@description('Tham số đặc tả: retention_days')
param retention_days string = '<TODO:law_retention>'

resource workspace 'Microsoft.OperationalInsights/workspaces@2025-02-01' = {
  name: workspace_name
  location: location
  tags: {
    owner: ownerTag
  }
  properties: {
    sku: {
      name: 'PerGB2018'
    }
    retentionInDays: int(retention_days)
    publicNetworkAccessForIngestion: 'Disabled'
    publicNetworkAccessForQuery: 'Disabled'
    features: {
      disableLocalAuth: true
    }
  }
}

output workspaceId string = workspace.id
