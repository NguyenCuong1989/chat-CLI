// key-vault — Key Vault — tầng 06_IP_COMPLIANCE_AND_SECURITY
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tenant Entra ID')
param tenantId string
@description('Tham số đặc tả: name')
param name string = '<TODO:keyvault_name>'
@description('Tham số đặc tả: purge_protection')
param purge_protection bool

resource vault 'Microsoft.KeyVault/vaults@2024-11-01' = {
  name: name
  location: location
  tags: {
    owner: ownerTag
  }
  properties: {
    tenantId: tenantId
    sku: {
      family: 'A'
      name: 'standard'
    }
    enableRbacAuthorization: true
    enableSoftDelete: true
    softDeleteRetentionInDays: 90
    enablePurgeProtection: purge_protection
    publicNetworkAccess: 'Disabled'
    networkAcls: {
      bypass: 'AzureServices'
      defaultAction: 'Deny'
    }
  }
}

output vaultName string = vault.name
