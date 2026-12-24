// artifact-storage — Storage Account (Blob, immutable) — tầng 02_MODEL_PRODUCT_FACTORY
// Trạng thái: PLANNED. Thân resource chưa viết: apiVersion và thuộc tính
// phải đối chiếu tài liệu Microsoft (learn.microsoft.com/azure) khi cài skill.
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: account_name')
param account_name string = '<TODO:account_name>'
@description('Tham số đặc tả: immutability_days')
param immutability_days string = '<TODO:immutability_days>'

// TODO: resource Storage Account (Blob, immutable) — viết sau khi đối chiếu tài liệu.
output status string = 'PLANNED'
