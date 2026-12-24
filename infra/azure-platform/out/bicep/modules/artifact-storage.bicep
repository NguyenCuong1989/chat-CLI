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

// TODO: resource Storage Account (Blob, immutable) — chưa đối chiếu schema, chưa viết thân.
output status string = 'PLANNED'
