// commercial-sql — Azure SQL Database — tầng 07_PUBLISHER_AND_COMMERCIAL_OPERATIONS
// Trạng thái: PLANNED. Thân resource chưa viết: apiVersion và thuộc tính
// phải đối chiếu tài liệu Microsoft (learn.microsoft.com/azure) khi cài skill.
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: server')
param server string = '<TODO:server>'
@description('Tham số đặc tả: database')
param database string = '<TODO:database>'

// TODO: resource Azure SQL Database — viết sau khi đối chiếu tài liệu.
output status string = 'PLANNED'
