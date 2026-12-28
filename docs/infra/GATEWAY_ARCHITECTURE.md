# Gateway-centric Architecture — Thiết kế và Runbook

> Trạng thái: thiết kế v1 đã chốt. Mỗi mục có nhãn `DONE` (đã kiểm chứng), `PENDING` (chưa làm), hoặc `MANUAL` (cần thao tác vật lý hoặc trên router).
> Căn cứ: `NETWORK_BASELINE.md` (hiện trạng ngày 2026-12-24) và cây LLM_ALPHA tầng 08.

## 0. Mô hình nền tảng (bất biến)

Đây là một **nền tảng máy chủ cung cấp năng lực tính toán và dịch vụ cho thiết bị người dùng**, không phải một tập máy tính SSH qua lại với nhau.

### Vai trò thiết bị

| Thiết bị | Vai trò | Không phải |
|---|---|---|
| **Titan** | Server / backend chính: compute, GPU, Docker, PostgreSQL, runtime AI, agent, lưu trữ, giám sát | Không chỉ là "máy chứa Gateway" |
| **MacBook M2** | Client và công cụ phát triển, điều khiển Titan khi cần quản trị | Không là backend; SSH vào Titan là kênh quản trị |
| **Mac mini** | Node hỗ trợ: năng lực phụ trợ, dự phòng Gateway ở giai đoạn sau | Không mặc định là client, cũng không mặc định là backend chính |
| **Client khác** (iPhone, iPad, Windows, Linux, web app, IDE) | Dùng năng lực qua Gateway | — |

### Nguyên tắc
1. **Client chỉ biết Gateway.** Không biết backend nằm ở máy nào, cổng nào, môi trường nào.
2. **Gateway biết toàn bộ hệ thống phía sau** qua service registry.
3. **Backend không bắt client thay đổi** khi vị trí, công nghệ, địa chỉ hay cấu hình đổi.
4. **SSH là management plane**, không phải đường sử dụng dịch vụ.
5. **Dữ liệu nền tảng không mở trực tiếp cho client.** Postgres, Redis, Ollama chỉ nhận kết nối từ Gateway hoặc dịch vụ nội bộ được cấp quyền.
6. **Phase 3 (Gateway dự phòng trên Mac mini) là nâng cấp tính sẵn sàng**, không phải mở rộng số lượng client.
7. **Mọi ứng dụng AI, Agent, MCP, Data, Execution tích hợp sau Gateway.** Không xây đường kết nối riêng cho từng client.

### Ba lớp kiến trúc

| Lớp | Thành phần | Trạng thái hiện tại (kiểm chứng ngày 2026-12-24) |
|---|---|---|
| **Infrastructure** | Titan, Mac mini, mạng (LAN, Wi-Fi, Thunderbolt), storage, GPU, Docker, OS, tài nguyên | Titan: Windows 11, i9-12900HX, RAM ~64 GB, GPU RTX 3080 Ti Laptop 16 GB (driver 610.88), ổ C còn 814 GB trống / 1094 GB dùng. Docker 29.10.2. Mạng: xem NETWORK_BASELINE. |
| **Service** | Model Runtime, Agent Runtime, Data (PostgreSQL, Redis), Knowledge/RAG, MCP, Execution (workers, tool runtime, task engine) | PostgreSQL 16 chạy (`chatcli-pg`). Ollama: chạy trên Mac mini và M2 (chưa xác nhận trên Titan). Redis: trên Mac mini. Agent, MCP, Knowledge, Task Engine: **chưa triển khai**. |
| **Access** | Gateway, Identity, API contract, DNS, TLS/CA, Client SDK | **Chưa triển khai.** Thiết kế ở các mục 1–7 bên dưới. |

Lưu ý đính chính: tài liệu trước và một nguồn bên ngoài ghi GPU là RTX 4090 và CPU i9-13950HX. Kiểm chứng trực tiếp trên máy cho thấy RTX 3080 Ti Laptop 16 GB và i9-12900HX. Thiết kế này dùng thông số đã kiểm chứng.

### Tác động lên các quyết định trước
- **D1 (Gateway trên Titan):** vẫn đúng, nhưng Titan là backend chính. Gateway là lớp cửa ngõ, không phải lý do Titan tồn tại.
- **D2 (SPOF):** Gateway đơn instance là điểm lỗi đơn của **lớp truy cập**. Backend cũng có SPOF riêng (Titan là node duy nhất có Postgres chính). Cần ghi cả hai vào rủi ro.
- **D5 (Postgres chính trên Titan):** đúng vai trò "Data trên backend chính".
- **Mac mini (D6):** là node hỗ trợ. Dịch vụ trên Mac mini được đăng ký trong registry như backend phụ, không được xem là nguồn dữ liệu chính.

## 1. Quyết định đã chốt

| # | Vấn đề | Quyết định | Lý do |
|---|---|---|---|
| D1 | Gateway đặt ở đâu | **Titan**, chạy như container Docker, một instance | Titan là node luôn bật, có Docker, sshd, Postgres. Mac mini và M2 là máy có lúc tắt hoặc dùng để phát triển. |
| D2 | Điểm lỗi đơn | Chấp nhận một instance ở v1, ghi rõ là SPOF. Phase 3 thêm instance dự phòng trên Mac mini. | Thêm HA ngay khi chưa có health check và registry là làm quá sớm. |
| D3 | DNS `gateway.dev.home.arpa` | v1: map trong `hosts` của M2 và Mac mini trỏ về `192.168.3.200`. Phase 2: chạy dnsmasq trên Titan làm DNS nội bộ. | Router không phân giải được tên tùy chỉnh. Hosts là cách ít rủi ro nhất để bắt đầu. |
| D4 | TLS | CA nội bộ do Gateway quản lý. Cài CA vào M2 và Mac mini. | Tránh cảnh báo chứng chỉ. Không dùng chứng chỉ public cho tên nội bộ. |
| D5 | Postgres | **Primary**: `chatcli-pg` trên Titan (đã có backup, chỉ bind 127.0.0.1). **Mac mini Postgres**: chỉ dùng cho thử nghiệm, không là nguồn dữ liệu chính, và chỉ nghe LAN cho Gateway. | Titan đã có backup đã kiểm chứng. Dữ liệu chính phải nằm ở nơi có backup. |
| D6 | Redis, Ollama trên Mac mini | Bind `127.0.0.1` nếu chỉ dùng cục bộ. Nếu Gateway cần gọi, bind đúng IP LAN và cho phép qua pf chỉ từ `192.168.3.200`. | Không mở cho mọi giao diện. |
| D7 | RDP trên Titan | Giới hạn theo `192.168.3.0/24` và `10.10.10.0/24`. Không tắt hẳn vì có thể cần truy cập đồ họa. | Giảm bề mặt tấn công mà không mất khả năng quản trị. |
| D8 | SSH và RDP | Management plane riêng, không đi qua Gateway. | Theo thiết kế của bạn. |
| D9 | Định tuyến mạng Titan | LAN (metric 0) là đường chính. Wi-Fi (metric 50) là dự phòng. Thunderbolt chỉ dùng cho M2. | Đã áp dụng và kiểm chứng: route mặc định đi qua LAN, Titan ra internet được. |
| D10 | Hai lớp Gateway | Tách rõ: **Network layer** (LAN, Thunderbolt, Docker bridge, route) và **API layer** (Gateway HTTP). Gateway không thay thế routing IP. | Theo đề xuất của bạn. |
| D11 | Logic nghiệp vụ | Không đặt trong Gateway. Gateway chỉ làm identity, discovery, routing, policy, resilience, observability. | Theo đề xuất của bạn. |

## 2. Sơ đồ mục tiêu

```
Clients (M2, Mac mini, apps, agents, MCP)
        │  https://gateway.dev.home.arpa  (CA nội bộ)
        ▼
  Gateway  — container trên Titan (192.168.3.200)
        │
        ├── /api/llm/*        → Ollama          (Mac mini :11434, LAN, chỉ từ Gateway)
        ├── /api/data/*       → Postgres        (Titan chatcli-pg 127.0.0.1:5432, qua proxy nội bộ)
        ├── /api/inference/*  → Docker services (Titan, bridge nội bộ)
        ├── /api/mcp/*        → MCP servers
        └── /api/* (Azure)    → Azure adapter   (Foundry, phase sau)

Management plane (ngoài Gateway):  SSH :22 · RDP :3389 (giới hạn dải LAN/TB)
Transport: LAN 192.168.3.0/24 (chính) · Wi-Fi (dự phòng) · Thunderbolt 10.10.10.0/24 (M2 ↔ Titan)
```

## 3. Ma trận truy cập

| Nguồn | Đích | Đường | Được phép |
|---|---|---|---|
| Client (M2, mini, apps) | Gateway :443 | LAN | Tất cả route đã đăng ký |
| Gateway | Ollama (mini) :11434 | LAN | Chỉ từ 192.168.3.200 |
| Gateway | Postgres (Titan) | localhost hoặc Docker network | Chỉ role của Gateway |
| Gateway | Redis (mini) | LAN | Chỉ từ 192.168.3.200 |
| Client | Postgres, Redis, Ollama trực tiếp | — | **Không** được phép |
| M2 | Titan SSH | Thunderbolt, LAN | Khóa mesh |
| Titan | M2, mini SSH | Thunderbolt, LAN | Khóa RSA `id_rsa_titan_m2` |

## 4. Service registry (phiên bản đầu)

| Service | Vị trí | Địa chỉ backend | Health check | Trạng thái |
|---|---|---|---|---|
| gateway | Titan | 192.168.3.200:443 | `/healthz` | PENDING |
| postgres-primary | Titan | 127.0.0.1:5432 | `pg_isready` | DONE (chạy, đã backup) |
| ollama | Mac mini | 192.168.3.28:11434 | `/api/tags` | PENDING (cần bind LAN có kiểm soát) |
| redis | Mac mini | 192.168.3.28:6379 | `PING` | PENDING (chỉ cần nếu có ứng dụng dùng) |
| postgres-dev | Mac mini | 192.168.3.28:5432 | `pg_isready` | PENDING (quyết định: không dùng làm nguồn chính) |
| azure-foundry | Azure | — | — | PLANNED (không triển khai) |

Registry lưu dưới dạng file YAML trong repo khi Gateway được dựng, không ghi bí mật.

## 5. Runbook

### Phase 0 — Khóa hiện trạng (DONE)
- Kiểm kê mạng và cổng: xem `NETWORK_BASELINE.md`.
- Titan: route mặc định qua LAN (DONE, đã kiểm chứng ngày 2026-12-24, Ethernet metric 10, route metric 0; Wi-Fi metric 50).
- SSH: Titan → M2 (Thunderbolt) và Titan → Mac mini (LAN) đều dùng RSA, DONE.
- Sao lưu và health check Postgres trên Titan, DONE.

### Phase 1 — Hardening trước khi có Gateway (PENDING, cần admin)
1. **Titan RDP** (admin): giới hạn quy tắc `Remote Desktop - User Mode (TCP-In)`, `(UDP-In)` và `Remote Desktop - Shadow (TCP-In)` theo `192.168.3.0/24,10.10.10.0/24,LocalSubnet`.
2. **Mac mini pf** (admin trên mini): bật tường lửa, cho phép 22 từ LAN, và cho phép 5432/6379/11434 chỉ từ `192.168.3.200`. Hiện các cổng này bind `*` nên cần đổi bind trước, hoặc chặn bằng pf.
3. **M2 pf**: bật tường lửa; cho phép 22 từ `10.10.10.0/24` và `192.168.3.0/24`; chặn 11434 và 5900 từ ngoài máy.
4. **Titan 4000, 5040, 7680, 8443**: xác định process bằng `Get-Process -Id <PID>` rồi quyết định giữ hoặc tắt. PENDING.
5. **Dọn container**: xóa container đã dừng không cần thiết và giữ một bản Desktop Commander. PENDING, không ảnh hưởng mạng.

### Phase 2 — Dựng Gateway và DNS (PENDING)
1. Chọn công nghệ Gateway: Caddy hoặc Traefik ở dạng container trên Titan, cấu hình bằng file. Ưu tiên Caddy vì cấu hình đơn giản và hỗ trợ TLS nội bộ.
2. Tạo CA nội bộ, cấp chứng chỉ cho `gateway.dev.home.arpa`. Cài CA vào M2 và Mac mini. MANUAL trên mỗi máy (cần xác nhận khi cài).
3. Thêm dòng `192.168.3.200 gateway.dev.home.arpa` vào hosts trên M2 và Mac mini. Cần admin.
4. Khai báo route `/api/data/*` trỏ đến proxy nội bộ tới Postgres. Không expose Postgres trực tiếp qua Gateway. Cân nhắc dùng PostgREST hoặc một service mỏng thay vì cho client nói thẳng với SQL.
5. Thêm `/healthz` cho Gateway và health check cho từng backend.
6. Ghi registry vào `docs/infra/service-registry.yaml`.

### Phase 3 — Dự phòng và quan sát (PENDING)
1. Instance Gateway thứ hai trên Mac mini, cấu hình giống hệt, dùng chung registry. Chuyển đổi bằng DNS: đổi bản ghi trong hosts hoặc dnsmasq.
2. Log truy cập và metrics đưa về một nơi (Grafana đã có trong Docker Desktop trên Titan).
3. Audit: ghi lại mọi thay đổi registry và mọi yêu cầu bị từ chối.

### Phase 4 — Azure adapter (PLANNED)
Chỉ triển khai khi có nhu cầu cụ thể, theo nguyên tắc Existing Resource First và Cost Aware. Gateway gọi Azure qua adapter. Không đưa Azure VNet hay Private Endpoint vào giai đoạn này.

## 6. Rủi ro và cách giảm

| Rủi ro | Mức | Giảm thiểu |
|---|---|---|
| Titan tắt thì mọi route ngừng | Cao | Phase 3 có instance dự phòng. Trước đó: sao lưu cấu hình Gateway và registry trong repo. |
| Wi-Fi DHCP đổi IP của Titan | Trung bình | Titan dùng IP tĩnh trên LAN. Gateway bind `192.168.3.200`, không bind Wi-Fi. |
| Mac mini mở cổng ra LAN | Cao | Phase 1 bước 2. Đây là ưu tiên đầu tiên. |
| Quên DHCP reservation, IP bị cấp lại | Trung bình | MANUAL trên router: giữ `192.168.3.200`, `192.168.3.193`, `192.168.3.28`. |
| Chứng chỉ CA nội bộ hết hạn | Thấp | Ghi ngày hết hạn vào registry, đặt nhắc việc. |
| Thay đổi topology không cập nhật registry | Trung bình | Quy tắc: mọi thay đổi địa chỉ phải sửa registry trước, rồi mới sửa máy. |

## 7. Việc không làm ở giai đoạn này
- Không đưa logic của Model Factory, Agent Factory hay Execution Engine vào Gateway.
- Không dựng Azure VNet, Private Endpoint hay VPN.
- Không mở Gateway ra internet.
- Không đổi định nghĩa cây LLM_ALPHA.

## 8. Trạng thái tổng hợp

| Hạng mục | Trạng thái |
|---|---|
| Kiểm kê hiện trạng | DONE |
| Route Titan qua LAN | DONE |
| SSH nội bộ giữa Titan, M2, mini | DONE |
| Sao lưu và health check Postgres Titan | DONE |
| Hardening RDP, pf trên mini và M2 | PENDING (cần admin) |
| Gateway và CA nội bộ | PENDING |
| DNS nội bộ | PENDING |
| DHCP reservation trên router | MANUAL |
| Gateway dự phòng | PENDING (Phase 3) |
| Azure adapter | PLANNED |

## Nguồn
- `docs/infra/NETWORK_BASELINE.md`
- Bằng chứng trực tiếp: route và metric Titan ngày 2026-12-24 (Ethernet 10 / route 0, Wi-Fi 50), kiểm tra `Test-NetConnection 8.8.8.8` từ M2 qua SSH: True.
