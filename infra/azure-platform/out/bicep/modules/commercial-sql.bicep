// commercial-sql — Azure SQL Database — tầng 07_PUBLISHER_AND_COMMERCIAL_OPERATIONS
// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.

@description('Region triển khai')
param location string
@description('Tag owner')
param ownerTag string
@description('Tham số đặc tả: server')
param server string = '<TODO:sql_server>'
@description('Tham số đặc tả: database')
param database string = '<TODO:sql_db>'

// TODO: resource Azure SQL Database — chưa đối chiếu schema, chưa viết thân.
output status string = 'PLANNED'
