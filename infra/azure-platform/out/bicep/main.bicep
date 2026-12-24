// LLM_ALPHA — Azure — phiên bản 0.1.0
// File sinh tự động từ system.spec.json. Không sửa tay phần module.
// Trạng thái: PLANNED. Chưa triển khai.

targetScope = 'resourceGroup'

param location string = '<TODO:primary_region>'
param ownerTag string = '<TODO:owner>'
param tenantId string = '<TODO:tenant_id>'

module azure_policy 'modules/azure-policy.bicep' = {
  name: 'azure_policy'
  params: {
    location: location
    ownerTag: ownerTag
    assignment_scope: '<TODO:policy_scope>'
    allowed_regions: ['<TODO:primary_region>']
  }
}

module rbac 'modules/rbac.bicep' = {
  name: 'rbac'
  params: {
    location: location
    ownerTag: ownerTag
    principals: '<TODO:principals>'
    role: '<TODO:least_privilege_role>'
  }
}

module ai_foundry 'modules/ai-foundry.bicep' = {
  name: 'ai_foundry'
  params: {
    location: location
    ownerTag: ownerTag
    account_name: '<TODO:foundry_account>'
    project_name: '<TODO:foundry_project>'
  }
}

module aml_workspace 'modules/aml-workspace.bicep' = {
  name: 'aml_workspace'
  params: {
    location: location
    ownerTag: ownerTag
    workspace_name: '<TODO:aml_workspace>'
  }
}

module artifact_storage 'modules/artifact-storage.bicep' = {
  name: 'artifact_storage'
  params: {
    location: location
    ownerTag: ownerTag
    account_name: '<TODO:storage_account>'
    immutability_days: '<TODO:retention_days>'
  }
}

module event_bus 'modules/event-bus.bicep' = {
  name: 'event_bus'
  params: {
    location: location
    ownerTag: ownerTag
    namespace: '<TODO:servicebus_namespace>'
  }
}

module event_grid 'modules/event-grid.bicep' = {
  name: 'event_grid'
  params: {
    location: location
    ownerTag: ownerTag
    topic: '<TODO:eventgrid_topic>'
  }
}

module functions 'modules/functions.bicep' = {
  name: 'functions'
  params: {
    location: location
    ownerTag: ownerTag
    app_name: '<TODO:functions_app>'
  }
}

module cosmos 'modules/cosmos.bicep' = {
  name: 'cosmos'
  params: {
    location: location
    ownerTag: ownerTag
    account_name: '<TODO:cosmos_account>'
  }
}

module agent_runtime 'modules/agent-runtime.bicep' = {
  name: 'agent_runtime'
  params: {
    location: location
    ownerTag: ownerTag
    environment: '<TODO:aca_environment>'
    app_name: '<TODO:agent_app>'
  }
}

module control_portal 'modules/control-portal.bicep' = {
  name: 'control_portal'
  params: {
    location: location
    ownerTag: ownerTag
    plan: '<TODO:app_service_plan>'
    app_name: '<TODO:control_app>'
  }
}

module api_gateway 'modules/api-gateway.bicep' = {
  name: 'api_gateway'
  params: {
    location: location
    ownerTag: ownerTag
    name: '<TODO:apim_name>'
    publisher_email: '<TODO:alert_email>'
  }
}

module agent_insights 'modules/agent-insights.bicep' = {
  name: 'agent_insights'
  params: {
    location: location
    ownerTag: ownerTag
    name: '<TODO:appinsights_name>'
  }
}

module edge_front_door 'modules/edge-front-door.bicep' = {
  name: 'edge_front_door'
  params: {
    location: location
    ownerTag: ownerTag
    profile: '<TODO:frontdoor_profile>'
  }
}

module inference_container_apps 'modules/inference-container-apps.bicep' = {
  name: 'inference_container_apps'
  params: {
    location: location
    ownerTag: ownerTag
    app_name: '<TODO:inference_app>'
  }
}

module key_vault 'modules/key-vault.bicep' = {
  name: 'key_vault'
  params: {
    location: location
    ownerTag: ownerTag
    tenantId: tenantId
    name: '<TODO:keyvault_name>'
    purge_protection: true
  }
}

module vnet 'modules/vnet.bicep' = {
  name: 'vnet'
  params: {
    location: location
    ownerTag: ownerTag
    address_space: '<TODO:vnet_cidr>'
  }
}

module commercial_sql 'modules/commercial-sql.bicep' = {
  name: 'commercial_sql'
  params: {
    location: location
    ownerTag: ownerTag
    server: '<TODO:sql_server>'
    database: '<TODO:sql_db>'
  }
}

module logic_apps 'modules/logic-apps.bicep' = {
  name: 'logic_apps'
  params: {
    location: location
    ownerTag: ownerTag
    name: '<TODO:logic_app>'
  }
}

module log_analytics 'modules/log-analytics.bicep' = {
  name: 'log_analytics'
  params: {
    location: location
    ownerTag: ownerTag
    workspace_name: '<TODO:law_name>'
    retention_days: '<TODO:law_retention>'
  }
}

module monitor_alerts 'modules/monitor-alerts.bicep' = {
  name: 'monitor_alerts'
  params: {
    location: location
    ownerTag: ownerTag
    action_group: '<TODO:action_group>'
  }
}

module budget 'modules/budget.bicep' = {
  name: 'budget'
  params: {
    location: location
    ownerTag: ownerTag
    amount: '<TODO:monthly_budget>'
    thresholds: ['50', '75', '90', '100']
  }
}

module audit_log 'modules/audit-log.bicep' = {
  name: 'audit_log'
  params: {
    location: location
    ownerTag: ownerTag
    workspace_name: '<TODO:law_name>'
  }
}
