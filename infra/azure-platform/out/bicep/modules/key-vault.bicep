// key-vault — Key Vault — tầng 06_IP_COMPLIANCE_AND_SECURITY
// Trạng thái: PLANNED. Thân resource chưa viết: apiVersion và thuộc tính
// phải đối chiếu tài liệu Microsoft (learn.microsoft.com/azure) khi cài skill.
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: name')
param name string = '<TODO:name>'
@description('Tham số đặc tả: purge_protection')
param purge_protection string = '<TODO:purge_protection>'

// TODO: resource Key Vault — viết sau khi đối chiếu tài liệu.
output status string = 'PLANNED'
