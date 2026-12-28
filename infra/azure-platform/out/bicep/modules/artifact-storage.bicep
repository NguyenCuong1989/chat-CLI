// artifact-storage — Storage Account (Blob, immutable) — tầng 02_MODEL_PRODUCT_FACTORY
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: account_name')
param account_name string = '<TODO:storage_account>'
@description('Tham số đặc tả: immutability_days')
param immutability_days string = '<TODO:retention_days>'

resource storage 'Microsoft.Storage/storageAccounts@2025-01-01' = {
  name: account_name
  location: location
  kind: 'StorageV2'
  sku: {
    name: 'Standard_ZRS'
  }
  tags: {
    owner: ownerTag
  }
  properties: {
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
    allowSharedKeyAccess: false
    defaultToOAuthAuthentication: true
    publicNetworkAccess: 'Disabled'
    supportsHttpsTrafficOnly: true
    immutableStorageWithVersioning: {
      enabled: true
    }
    networkAcls: {
      defaultAction: 'Deny'
      bypass: 'AzureServices'
    }
  }
}

// immutability_days được áp dụng theo từng container (immutabilityPolicy), không ở tài khoản.
output storageId string = storage.id
output immutabilityDays int = int(immutability_days)
