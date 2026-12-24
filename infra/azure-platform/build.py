#!/usr/bin/env python3
"""Build đặc tả LLM_ALPHA trên Azure thành kế hoạch và tham số.

Chỉ dùng thư viện chuẩn. Đọc system.spec.json, kiểm tra cấu trúc,
đếm các giá trị <TODO>, rồi ghi ra thư mục out/:
  - plan.md            kế hoạch theo tầng và thành phần
  - parameters.json    tham số triển khai (giữ nguyên <TODO> chưa điền)
  - todo.md            danh sách giá trị còn thiếu
  - build-report.json  kết quả kiểm tra
Không gọi Azure, không tạo tài nguyên. Triển khai thật là bước riêng.
"""
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
SPEC = HERE / "system.spec.json"
OUT = HERE / "out"
TODO_RE = re.compile(r"^<TODO(?::([A-Za-z0-9_]+))?>$")


def iter_values(node, path=""):
    """Duyệt đệ quy mọi giá trị chuỗi, trả về (đường dẫn, giá trị)."""
    if isinstance(node, dict):
        for k, v in node.items():
            yield from iter_values(v, f"{path}.{k}" if path else k)
    elif isinstance(node, list):
        for i, v in enumerate(node):
            yield from iter_values(v, f"{path}[{i}]")
    elif isinstance(node, str):
        yield path, node


def validate(spec):
    errors = []
    layer_ids = [layer.get("id") for layer in spec.get("layers", [])]
    if len(layer_ids) != len(set(layer_ids)):
        errors.append("Trùng id tầng.")
    if len(layer_ids) != 10:
        errors.append(f"Cây LLM_ALPHA có 10 tầng, đặc tả có {len(layer_ids)}.")
    names = []
    for layer in spec.get("layers", []):
        for comp in layer.get("components", []):
            if "name" not in comp or "service" not in comp:
                errors.append(f"Thành phần thiếu name/service trong {layer.get('id')}.")
            names.append(comp.get("name"))
    if len(names) != len(set(names)):
        errors.append("Trùng tên thành phần.")
    if spec.get("provider") != "Azure":
        errors.append("provider phải là Azure.")
    return errors


def collect_todos(spec):
    todos = []
    for path, value in iter_values(spec):
        m = TODO_RE.match(value)
        if m:
            todos.append({"path": path, "key": m.group(1) or path.rsplit(".", 1)[-1]})
    return todos


def render_plan(spec, todos):
    lines = [
        f"# Kế hoạch triển khai {spec['system']} trên {spec['provider']}",
        "",
        f"- Phiên bản đặc tả: {spec['version']}",
        f"- Trạng thái mặc định: {spec['status_default']} (chưa triển khai, chưa có bằng chứng)",
        f"- Giá trị còn thiếu: {len(todos)}",
        "",
    ]
    for layer in spec["layers"]:
        lines.append(f"## {layer['id']}")
        if not layer["components"]:
            lines.append("_Không có thành phần ở giai đoạn này._")
        for comp in layer["components"]:
            lines.append(f"- **{comp['name']}** — {comp['service']} — `{spec['status_default']}`")
        lines.append("")
    return "\n".join(lines)


GUARDRAILS = [
    "Managed identity, không có client secret trong code hay cấu hình.",
    "Azure Policy: giới hạn region theo allowed-locations, bật mã hóa, chặn public endpoint.",
    "Private Endpoint cho dịch vụ dữ liệu; public network access tắt mặc định.",
    "Cost Management budget với cảnh báo 50/75/90/100 %.",
    "Diagnostic settings gửi log về Log Analytics để lưu và kiểm toán.",
]

SERVICE_NOTES = {
    "Storage": "Bật immutable blob và versioning cho artifact và bằng chứng.",
    "Cosmos": "Dữ liệu vận hành dạng tài liệu; partition key và throughput phải được chốt.",
    "SQL": "Dữ liệu giao dịch và quản trị; CMK nếu dữ liệu được phân loại confidential trở lên.",
    "Foundry": "Chỉ là bề mặt agent và model; không thay thế Model Product Factory.",
    "Machine Learning": "Hỗ trợ nghiên cứu và huấn luyện; không sở hữu quy trình phát hành.",
    "API Management": "Điểm vào của client; policy xác thực và giới hạn tốc độ.",
    "Front Door": "Ingress toàn cầu; WAF bật; chỉ mở khi có nhu cầu truy cập ngoài LAN.",
    "Key Vault": "Lưu secret, key, certificate; purge protection bật.",
    "Virtual Network": "Mạng riêng cho các dịch vụ; NSG mặc định deny.",
    "Service Bus": "Hàng đợi có dead-letter; không lưu dữ liệu nhạy cảm không mã hóa.",
    "Event Grid": "Phân phối sự kiện giữa các tầng; có retry và dead-letter.",
    "Functions": "Xử lý nền cho tầng 02, 04, 08; không chứa logic nghiệp vụ của Model Factory.",
    "Container Apps": "Runtime container cho agent và inference; scale tối đa được giới hạn.",
    "App Service": "Control portal; xác thực bằng Entra ID.",
    "Application Insights": "Telemetry và tracing của ứng dụng.",
    "Log Analytics": "Retention theo quy định dữ liệu; là nơi gom log trung tâm.",
    "Azure Monitor": "Cảnh báo theo error rate, latency và cost.",
    "Logic Apps": "Quy trình phê duyệt và tích hợp connector.",
    "Azure Policy": "Chỉ có hiệu lực khi được assign; nếu không có assignment thì không tồn tại.",
    "RBAC": "Phân quyền theo chức năng; không gán Owner cho tài khoản dịch vụ.",
}


def render_component(spec, layer, comp):
    note = next((v for k, v in SERVICE_NOTES.items() if k in comp["service"]), "Theo tài liệu tầng và đặc tả.")
    lines = [
        f"# {comp['name']}",
        "",
        f"- Tầng: `{layer['id']}`",
        f"- Dịch vụ Azure: {comp['service']}",
        f"- Trạng thái: `{spec['status_default']}` (chưa triển khai, chưa có bằng chứng)",
        f"- Vai trò: {note}",
        "",
        "## Tham số",
        "",
    ]
    for k, v in comp.get("params", {}).items():
        lines.append(f"- `{k}`: `{json.dumps(v, ensure_ascii=False)}`")
    lines += ["", "## Guardrail (theo tài liệu tham chiếu Azure)", ""]
    lines += [f"- [ ] {g}" for g in GUARDRAILS]
    lines += [
        "",
        "## Nguồn chính thức",
        "",
        f"- learn.microsoft.com/azure — tra cứu dịch vụ {comp['service']} trước khi khẳng định bất kỳ tính năng nào.",
        "",
    ]
    return "\n".join(lines)


def render_components(spec):
    base = OUT / "components"
    count = 0
    for layer in spec["layers"]:
        folder = base / layer["id"]
        folder.mkdir(parents=True, exist_ok=True)
        for comp in layer["components"]:
            (folder / f"{comp['name']}.md").write_text(
                render_component(spec, layer, comp), encoding="utf-8")
            count += 1
    return count


def load_skill_index():
    """Trả về (skill -> plugin), kiểm tra danh mục skill."""
    registry = json.loads((HERE / "skill_registry.json").read_text(encoding="utf-8"))
    index = {}
    for plugin in registry["plugins"]:
        for skill in plugin["skills"]:
            if skill in index:
                raise ValueError(f"Skill trùng giữa hai plugin: {skill}")
            index[skill] = plugin
    return registry, index


def check_skill_map(spec, index):
    """Mỗi thành phần phải có ánh xạ, và mọi skill được ánh xạ phải có trong danh mục."""
    mapping = json.loads((HERE / "component_skills.json").read_text(encoding="utf-8"))["map"]
    errors, used = [], set()
    for layer in spec["layers"]:
        for comp in layer["components"]:
            name = comp["name"]
            skills = mapping.get(name)
            if skills is None:
                errors.append(f"Thành phần chưa có ánh xạ skill: {name}")
                continue
            for s in skills:
                if s not in index:
                    errors.append(f"Skill không có trong danh mục: {s} (thành phần {name})")
                used.add(s)
    return mapping, errors, used


def render_manifest(registry, index, mapping, used):
    lines = [
        "# Manifest cài đặt skill — LLM_ALPHA trên Azure",
        "",
        "Trạng thái toàn bộ: NOT_INSTALLED. Cài bằng thẻ trong claude.ai, không cài bằng script.",
        "",
        "## Plugin cần cài",
        "",
    ]
    for p in registry["plugins"]:
        needed = sorted(s for s in p["skills"] if s in used)
        lines.append(f"- **{p['name']}** ({p['publisher']}) — `{p['status']}`")
        lines.append(f"  - Cài: {p['install']}")
        lines.append(f"  - Skill được dùng: {len(needed)} / {len(p['skills'])}")
        for s in needed:
            lines.append(f"    - `{s}`")
    lines += ["", "## Ánh xạ thành phần → skill", ""]
    for comp, skills in mapping.items():
        lines.append(f"- `{comp}`: " + ", ".join(f"`{s}`" for s in skills))
    lines += ["", "## Ghi chú", "", registry["status_note"], ""]
    return "\n".join(lines)


# Thân resource đã đối chiếu với Bicep schema (bicepschema_get).
# apiVersion lấy đúng từ schema: Microsoft.KeyVault/vaults@2024-11-01,
# Microsoft.DocumentDB/databaseAccounts@2025-04-15.
BICEP_BODIES = {
    "key-vault": """resource vault 'Microsoft.KeyVault/vaults@2024-11-01' = {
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
""",
    "cosmos": """resource cosmosAccount 'Microsoft.DocumentDB/databaseAccounts@2025-04-15' = {
  name: account_name
  location: location
  kind: 'GlobalDocumentDB'
  tags: {
    owner: ownerTag
  }
  properties: {
    databaseAccountOfferType: 'Standard'
    locations: [
      {
        locationName: location
        failoverPriority: 0
        isZoneRedundant: false
      }
    ]
    consistencyPolicy: {
      defaultConsistencyLevel: 'Session'
    }
    publicNetworkAccess: 'Disabled'
    disableLocalAuth: true
    minimalTlsVersion: 'Tls12'
    networkAclBypass: 'None'
    enableAutomaticFailover: false
  }
}

output accountName string = cosmosAccount.name
""",
}


# Thân đã đối chiếu schema (bicepschema_get): Log Analytics 2025-02-01, Storage 2025-01-01.
# Budget chưa viết: cần ngày bắt đầu và email nhận cảnh báo, đặc tả chưa có.
BICEP_BODIES.update({
    "log-analytics": """resource workspace 'Microsoft.OperationalInsights/workspaces@2025-02-01' = {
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
""",
    "artifact-storage": """resource storage 'Microsoft.Storage/storageAccounts@2025-01-01' = {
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
""",
})


def bicep_type(value):
    if isinstance(value, bool):
        return "bool"
    if isinstance(value, list):
        return "array"
    if isinstance(value, (int, float)):
        return "int"
    return "string"


def bicep_module(spec, layer, comp):
    """Module Bicep: tham số theo đặc tả; thân resource lấy từ BICEP_BODIES nếu đã đối chiếu schema."""
    params = comp.get("params", {})
    body = BICEP_BODIES.get(comp["name"])
    lines = [
        f"// {comp['name']} — {comp['service']} — tầng {layer['id']}",
        "// Guardrail: managed identity; không secret; public network tắt; log về Log Analytics.",
        "",
        "@description('Region triển khai')",
        "param location string",
        "@description('Tag owner')",
        "param ownerTag string",
    ]
    if body and "tenantId" in body:
        lines += ["@description('Tenant Entra ID')", "param tenantId string"]
    for key, value in params.items():
        lines.append(f"@description('Tham số đặc tả: {key}')")
        if isinstance(value, str) and value.startswith("<TODO"):
            lines.append(f"param {key} string = '{value}'")
        else:
            lines.append(f"param {key} {bicep_type(value)}")
    lines.append("")
    if body:
        lines.append(body)
    else:
        lines += [
            f"// TODO: resource {comp['service']} — chưa đối chiếu schema, chưa viết thân.",
            "output status string = 'PLANNED'",
            "",
        ]
    return "\n".join(lines)


def bicep_main(spec):
    g = spec["global_parameters"]
    lines = [
        f"// {spec['system']} — {spec['provider']} — phiên bản {spec['version']}",
        "// File sinh tự động từ system.spec.json. Không sửa tay phần module.",
        "// Trạng thái: PLANNED. Chưa triển khai.",
        "",
        "targetScope = 'resourceGroup'",
        "",
        f"param location string = '{g['primary_region']}'",
        f"param ownerTag string = '{g['owner_tag']}'",
        f"param tenantId string = '{g['tenant_id']}'",
        "",
    ]
    for layer in spec["layers"]:
        for comp in layer["components"]:
            mod = comp["name"].replace("-", "_")
            lines.append(f"module {mod} 'modules/{comp['name']}.bicep' = {{")
            lines.append("  name: '" + mod + "'")
            lines.append("  params: {")
            lines.append("    location: location")
            lines.append("    ownerTag: ownerTag")
            body = BICEP_BODIES.get(comp["name"], "")
            if "tenantId" in body:
                lines.append("    tenantId: tenantId")
            for key, value in comp.get("params", {}).items():
                if isinstance(value, bool):
                    literal = "true" if value else "false"
                elif isinstance(value, (int, float)):
                    literal = str(value)
                elif isinstance(value, list):
                    literal = "[" + ", ".join(f"'{v}'" for v in value) + "]"
                else:
                    literal = f"'{value}'"
                lines.append(f"    {key}: {literal}")
            lines.append("  }")
            lines.append("}")
            lines.append("")
    return "\n".join(lines)


def render_bicep(spec):
    base = OUT / "bicep"
    (base / "modules").mkdir(parents=True, exist_ok=True)
    (base / "main.bicep").write_text(bicep_main(spec), encoding="utf-8")
    count = 0
    for layer in spec["layers"]:
        for comp in layer["components"]:
            (base / "modules" / f"{comp['name']}.bicep").write_text(
                bicep_module(spec, layer, comp), encoding="utf-8")
            count += 1
    return count


def check_capabilities(spec):
    """Kiểm tra năng lực theo 8 bước tài liệu tham chiếu. Trả về danh sách kết quả."""
    caps = json.loads((HERE / "capabilities.json").read_text(encoding="utf-8"))["capabilities"]
    comps = {c["name"]: c for layer in spec["layers"] for c in layer["components"]}
    flat = list(iter_values(spec))
    results = []
    for cap in caps:
        problems = []
        for name in cap.get("requires_components", []):
            if name not in comps:
                problems.append(f"thiếu thành phần {name}")
        rp = cap.get("requires_param")
        if rp:
            comp = comps.get(rp["component"])
            if comp is None or rp["param"] not in comp.get("params", {}):
                problems.append(f"thiếu tham số {rp['component']}.{rp['param']}")
        for rule in cap.get("forbidden", []):
            comp = comps.get(rule["component"])
            if comp and comp.get("params", {}).get(rule["param"]) == rule["value"]:
                problems.append(f"vi phạm: {rule['component']}.{rule['param']} = {rule['value']}")
        for key in cap.get("forbidden_keys", []):
            if any(path.split(".")[-1] == key or path.split(".")[-1].startswith(key + "[") for path, _ in flat):
                problems.append(f"có khóa bị cấm: {key}")
        results.append({"id": cap["id"], "title": cap["title"],
                        "status": "PASS" if not problems else "FAIL",
                        "problems": problems,
                        "manual": cap.get("manual", [])})
    return results


def render_capabilities(results):
    lines = ["# Kiểm tra năng lực theo tài liệu tham chiếu Azure", "",
             "Kiểm tra trên đặc tả, không chứng minh đã triển khai.", ""]
    for r in results:
        lines.append(f"## {r['id']} — {r['status']}")
        lines.append(f"- {r['title']}")
        for p in r["problems"]:
            lines.append(f"- Lỗi: {p}")
        for m in r["manual"]:
            lines.append(f"- Ngoài phạm vi đặc tả (thủ công): {m}")
        lines.append("")
    return "\n".join(lines)


def render_skill_systems(mapping):
    """Mỗi skill của Azure Skills là một hệ con riêng: một file mô tả, trạng thái, thành phần dùng."""
    data = json.loads((HERE / "skill_systems.json").read_text(encoding="utf-8"))
    base = OUT / "skill-systems"
    base.mkdir(parents=True, exist_ok=True)
    count = 0
    for system in data["systems"]:
        skill = system["skill"]
        comps = sorted(c for c, skills in mapping.items() if skill in skills)
        note = ("Mô tả từ danh sách skill." if system["source"] == "listing"
                else "Mô tả suy ra từ tên, chưa đọc nội dung skill.")
        lines = [
            f"# {skill}",
            "",
            f"- Plugin: {data['plugin']}",
            f"- Trạng thái: `NOT_INSTALLED` (chưa cài, chưa triển khai)",
            f"- Mô tả: {system['description']}",
            f"- Nguồn: {note}",
            "",
            "## Thành phần dùng hệ này",
            "",
        ]
        lines += [f"- `{c}`" for c in comps] or ["- (chưa có thành phần nào ánh xạ tới skill này)"]
        lines += ["", "## Nguồn chính thức", "", "- learn.microsoft.com/azure — đối chiếu trước khi khẳng định tính năng.", ""]
        (base / f"{skill}.md").write_text("\n".join(lines), encoding="utf-8")
        count += 1
    return count


def main():
    spec = json.loads(SPEC.read_text(encoding="utf-8"))
    errors = validate(spec)
    registry, index = load_skill_index()
    mapping, map_errors, used = check_skill_map(spec, index)
    errors += map_errors
    if errors:
        print("Đặc tả không hợp lệ:")
        for e in errors:
            print(" -", e)
        return 1

    todos = collect_todos(spec)
    OUT.mkdir(exist_ok=True)

    (OUT / "plan.md").write_text(render_plan(spec, todos), encoding="utf-8")
    (OUT / "parameters.json").write_text(
        json.dumps({"global_parameters": spec["global_parameters"],
                    "layers": spec["layers"]}, ensure_ascii=False, indent=2),
        encoding="utf-8")
    todo_lines = ["# Giá trị còn thiếu", ""]
    todo_lines += [f"- `{t['path']}` (khóa: {t['key']})" for t in todos]
    (OUT / "todo.md").write_text("\n".join(todo_lines) + "\n", encoding="utf-8")
    written = render_components(spec)
    bicep_written = render_bicep(spec)
    (OUT / "skills-manifest.md").write_text(
        render_manifest(registry, index, mapping, used), encoding="utf-8")
    skill_systems_written = render_skill_systems(mapping)
    cap_results = check_capabilities(spec)
    (OUT / "capabilities.md").write_text(render_capabilities(cap_results), encoding="utf-8")
    cap_failed = [r["id"] for r in cap_results if r["status"] == "FAIL"]
    report = {
        "status": "ok" if not cap_failed else "capability_failed",
        "capabilities_total": len(cap_results),
        "capabilities_pass": len(cap_results) - len(cap_failed),
        "capabilities_failed": cap_failed,
        "skills_in_registry": len(index),
        "skills_used_by_components": len(used),
        "plugins_required": sum(1 for p in registry["plugins"] if any(s in used for s in p["skills"])),
        "layers": len(spec["layers"]),
        "components": sum(len(layer["components"]) for layer in spec["layers"]),
        "component_files_written": written,
        "bicep_modules_written": bicep_written,
        "skill_systems_written": skill_systems_written,
        "todo_count": len(todos),
        "ready_to_deploy": len(todos) == 0,
    }
    (OUT / "build-report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
