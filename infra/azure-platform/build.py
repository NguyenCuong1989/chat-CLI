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


def main():
    spec = json.loads(SPEC.read_text(encoding="utf-8"))
    errors = validate(spec)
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
    report = {
        "status": "ok",
        "layers": len(spec["layers"]),
        "components": sum(len(layer["components"]) for layer in spec["layers"]),
        "todo_count": len(todos),
        "ready_to_deploy": len(todos) == 0,
    }
    (OUT / "build-report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
