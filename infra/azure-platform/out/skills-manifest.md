# Manifest cài đặt skill — LLM_ALPHA trên Azure

Trạng thái toàn bộ: NOT_INSTALLED. Cài bằng thẻ trong claude.ai, không cài bằng script.

## Plugin cần cài

- **Azure Skills** (Microsoft) — `NOT_INSTALLED`
  - Cài: thẻ cài đặt trong claude.ai
  - Skill được dùng: 17 / 35
    - `appinsights-instrumentation`
    - `azure-ai`
    - `azure-aigateway`
    - `azure-compliance`
    - `azure-cost`
    - `azure-deploy`
    - `azure-diagnostics`
    - `azure-enterprise-infra-planner`
    - `azure-messaging`
    - `azure-prepare`
    - `azure-reliability`
    - `azure-storage`
    - `deploy-model`
    - `entra-app-registration`
    - `finetuning`
    - `microsoft-foundry`
    - `python-appservice-deploy`
- **Azure DevKit** (Azure DevKit maintainers) — `NOT_INSTALLED`
  - Cài: thẻ cài đặt trong claude.ai
  - Skill được dùng: 2 / 6
    - `functions-scaffold`
    - `rbac-azure-audit`
- **Azure Cosmos DB** (Azure Cosmos DB) — `NOT_INSTALLED`
  - Cài: thẻ cài đặt trong claude.ai
  - Skill được dùng: 1 / 1
    - `cosmosdb-best-practices`
- **azure-sql-developer** (Microsoft) — `NOT_INSTALLED`
  - Cài: thẻ cài đặt trong claude.ai
  - Skill được dùng: 3 / 17
    - `azuresql-db-auth`
    - `azuresql-db-scaffold`
    - `azuresql-db-schema-migration`
- **microsoft-docs** (Microsoft) — `NOT_INSTALLED`
  - Cài: thẻ cài đặt trong claude.ai
  - Skill được dùng: 0 / 3
- **Azure MCP Server** (Microsoft) — `NOT_INSTALLED`
  - Cài: tiện ích máy tính (Windows, macOS, Linux có biến thể riêng)
  - Skill được dùng: 0 / 0

## Ánh xạ thành phần → skill

- `azure-policy`: `azure-compliance`, `rbac-azure-audit`
- `rbac`: `entra-app-registration`, `rbac-azure-audit`
- `ai-foundry`: `microsoft-foundry`, `azure-ai`, `deploy-model`
- `aml-workspace`: `azure-ai`, `finetuning`
- `artifact-storage`: `azure-storage`
- `event-bus`: `azure-messaging`
- `event-grid`: `azure-messaging`
- `functions`: `functions-scaffold`, `azure-deploy`
- `cosmos`: `cosmosdb-best-practices`
- `agent-runtime`: `azure-deploy`, `azure-prepare`
- `control-portal`: `python-appservice-deploy`, `entra-app-registration`
- `api-gateway`: `azure-aigateway`
- `agent-insights`: `appinsights-instrumentation`, `azure-diagnostics`
- `edge-front-door`: `azure-reliability`
- `inference-container-apps`: `azure-deploy`
- `key-vault`: `azure-compliance`
- `vnet`: `azure-enterprise-infra-planner`
- `commercial-sql`: `azuresql-db-scaffold`, `azuresql-db-schema-migration`, `azuresql-db-auth`
- `logic-apps`: `azure-messaging`
- `log-analytics`: `azure-diagnostics`
- `monitor-alerts`: `azure-diagnostics`, `appinsights-instrumentation`
- `budget`: `azure-cost`
- `audit-log`: `azure-compliance`

## Ghi chú

Danh mục lấy từ tên và mô tả trong marketplace. Chưa cài, chưa đọc nội dung skill. Mọi ánh xạ là đề xuất, cần đối chiếu khi cài.
