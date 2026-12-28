# Network Architecture & Infrastructure Baseline

> Trạng thái ghi nhận ngày 2026-12-24, bằng lệnh chỉ đọc (không đổi cấu hình).
> Đây là **ảnh chụp hiện trạng**, không phải kết luận về kiến trúc đích. Theo nguyên tắc `Evidence Driven`
> của LLM_ALPHA, mọi trạng thái dưới đây là `OBSERVED` tại thời điểm kiểm kê; các mục `PLANNED` không được coi là đã triển khai.

Khung tham chiếu: cây LLM_ALPHA 10 tầng, phần hạ tầng nằm ở `08_AZURE_OPTIONAL_INFRASTRUCTURE` (Physical/Local Network).
Phần mạng cloud (Azure VNet, Private Endpoint…) **không thuộc baseline này**.

## 1. Node

| Node | Vai trò | Hệ điều hành | Ghi chú |
|---|---|---|---|
| Titan GT77 (`ai`) | Compute / Docker / PostgreSQL | Windows 11 (build 22631) | Shell SSH mặc định: Git Bash |
| MacBook M2 (`Andy-3`) | Development / execution | macOS | Hiện là máy điều khiển |
| Mac mini (`Cuongs-Mac-mini`) | Distributed node | macOS, M1 | Remote Login bật |
| Router / Gateway | LAN, DHCP, DNS | — | `192.168.3.1` |

## 2. Giao diện và địa chỉ

| Node | Giao diện | Trạng thái | Địa chỉ | Cách cấp |
|---|---|---|---|---|
| Titan | `Ethernet` (LAN) | **Disconnected** (MediaConnectionState) | 192.168.3.200/24 | Static (đã đặt 2026-12-24) |
| Titan | `Wi-Fi` | Up | 192.168.3.85/24 | DHCP |
| Titan | `Ethernet 2` (Thunderbolt) | Up, 20 Gbps | 10.10.10.1/24 | Static |
| Titan | `vEthernet (WSL)` | — | 172.20.0.1/20 | Manual (Hyper-V NAT) |
| M2 | `en0` (LAN/Wi-Fi) | Up | 192.168.3.193/24 | DHCP |
| M2 | `bridge0` (Thunderbolt Bridge) | Up | 10.10.10.2/24 | Static (sudo networksetup) |
| M2 | `bridge100/101/102` | Up | 10.211.55.2, 10.37.129.2, 192.168.64.1 | Virtualization (Parallels/VMware/Apple) |
| Mac mini | `en1` (LAN) | Up | 192.168.3.28/24 | DHCP |

## 3. Route và DNS

| Node | Route mặc định | DNS |
|---|---|---|
| Titan | **Wi-Fi (metric 0)** và Ethernet (metric 256), cả hai qua 192.168.3.1 | 192.168.3.1 |
| M2 | en0 → 192.168.3.1 | 192.168.3.1 |
| Mac mini | en1 → 192.168.3.1 | 192.168.3.1 |

Titan có **hai giao diện cùng dải 192.168.3.0/24** (Wi-Fi và Ethernet). Lưu lượng ra ngoài đi qua Wi-Fi vì metric thấp hơn.

## 4. Tường lửa

| Node | Trạng thái | Quy tắc đáng chú ý |
|---|---|---|
| Titan (Windows Defender) | Bật ở Domain/Private/Public, Default Inbound: NotConfigured | OpenSSH: giới hạn 192.168.3.0/24, 10.10.10.0/24, LocalSubnet. **Remote Desktop (TCP/UDP-In) và Remote Desktop - Shadow: profile Any** |
| M2 (macOS) | **Tắt** (State = 0) | — |
| Mac mini (macOS) | **Tắt** (State = 0) | — |

## 5. Dịch vụ đang lắng nghe (cổng, phạm vi bind)

**Titan** (bind `0.0.0.0` trừ khi ghi chú khác)
- 22 sshd (đã xác nhận Running)
- **3389 RDP** — 0.0.0.0 và `::`
- 4000, 5040, 7680, 8443 — 0.0.0.0 hoặc `::`, **chưa xác định chủ sở hữu**
- 5432 Postgres (`chatcli-pg`) — **127.0.0.1 (đúng thiết kế)**
- 2375 Docker API — 127.0.0.1
- 49664–49679, 57197 — dịch vụ hệ thống Windows

**M2** (macOS)
- `*.22` sshd, `*.445` SMB, `*.5900` VNC
- **`*.11434` Ollama** — mọi giao diện
- `*.8090`, `*.5000`, `*.7000`, `*.3031`, `*.3283`, `*.88`, `*.53` — mọi giao diện, chưa xác định
- 127.0.0.1: 3000, 6379, 8080, 8787, 9999… (chỉ local)

**Mac mini** (macOS)
- `*.22` sshd, `*.445` SMB, `*.5900` VNC
- **`*.5432` Postgres — mọi giao diện** (không phải 127.0.0.1)
- **`*.11434` Ollama — mọi giao diện**
- **`*.6379` Redis — mọi giao diện**
- `*.8080`, `*.9443`, `*.8770`, `*.5000`… — mọi giao diện, chưa xác định

## 6. Docker (Titan)

Network: `bridge`, `host`, `none`, `kind`, `agent-swarm_default`, `hyperai-titan_core-ingress`, `hyperai-titan_host-egress`, `hyperai-titan_hyperai-internal`, `plebench-serve-egress`, `t1055-collision-lab_labnet`, `t1055-collision-lab_uinet`, các network của extension Docker Desktop.

Container đang chạy liên quan hạ tầng:
- `chatcli-pg` — Postgres 16, `127.0.0.1:5432`, restart unless-stopped
- `brave_tu`, `sweet_pare` — `mcp/desktop-commander:0.3.9-titan` (hai bản, cần xác định đâu là bản đang dùng)
- `jolly_zhukovsky` — `mcp/desktop-commander:latest`, chạy 4 giờ
- Các extension Docker Desktop (ngrok, grafana, prizz, pgmystery, telkombe)

Container đã dừng (dọn dẹp được, chưa xóa): `hyperai-titan-*` (3), `omega-llm-verify`, `t1055-*` (3), `swarm-*` (12), `agent-swarm`/`agent-fs`/`swarm-tei`.

Subnet của các Docker network chưa được liệt kê đầy đủ, nên **chưa kiểm tra xung đột subnet** (xem mục 8).

## 7. SSH — bản đồ tin cậy

| Từ → Đến | Đường | Trạng thái | Khóa |
|---|---|---|---|
| M2 → Titan | Thunderbolt 10.10.10.1 | OK | ed25519 mesh |
| M2 → Titan | LAN 192.168.3.200 | **Lỗi: cáp LAN rút** | — |
| M2 → Mac mini | LAN 192.168.3.28 | OK | ed25519 mesh |
| Titan → M2 | Thunderbolt 10.10.10.2 | OK | RSA 4096 `id_rsa_titan_m2` |
| Titan → M2 | LAN 192.168.3.193 | **Không có phản hồi** (ping và TCP 22) | — |
| Titan → Mac mini | LAN 192.168.3.28 | OK | RSA 4096 `id_rsa_titan_m2` |

Khóa `titan-to-m2` (ed25519) của Titan vẫn còn trong `authorized_keys` của M2 và Mac mini, nhưng không còn dùng cho luồng Titan → M2/Mac mini.

## 8. Phát hiện (Findings)

| # | Mức | Phát hiện | Ảnh hưởng toàn hệ thống |
|---|---|---|---|
| F1 | Cao | Cáp LAN của Titan đang rút (Ethernet Disconnected). IP 192.168.3.200 không truy cập được. | Alias `titan` trên M2 rơi về LAN sẽ thất bại khi Thunderbolt cũng không có. Đã xác nhận lỗi này là do cáp, không phải cấu hình. |
| F2 | Cao | Mac mini Postgres (5432), Ollama (11434), Redis (6379) lắng nghe trên mọi giao diện, macOS firewall tắt. | Dữ liệu có thể truy cập từ mọi máy trong LAN. Cần xác định chủ sở hữu dữ liệu, backup và quyền truy cập (nguyên tắc tầng 08). |
| F3 | Cao | Titan: RDP 3389 bind 0.0.0.0, quy tắc Remote Desktop profile Any. | Bề mặt tấn công lớn nhất trên Titan. Cần giới hạn theo dải mạng hoặc tắt nếu không dùng. |
| F4 | Trung bình | Titan default route qua Wi-Fi (metric 0), LAN và Wi-Fi cùng dải 192.168.3.0/24. | Lưu lượng ra ngoài và có thể cả phiên SSH không đi qua đường đã chọn; Wi-Fi DHCP có thể đổi IP. |
| F5 | Trung bình | M2 và Mac mini: Ollama 11434 bind mọi giao diện, M2 có VNC 5900 và SMB 445. | Mở rộng bề mặt, không khớp nguyên tắc Security First. |
| F6 | Trung bình | Titan → M2 LAN không có phản hồi, dù Titan → Mac mini LAN vẫn hoạt động. | Nguyên nhân chưa xác định (nghi ngờ Wi-Fi của M2 cô lập client). Đường Thunderbolt là đường đáng tin cậy duy nhất giữa Titan và M2. |
| F7 | Trung bình | Titan: 4000, 5040, 7680, 8443 bind 0.0.0.0, chưa rõ chủ sở hữu. | Cần truy ra process trước khi kết luận. |
| F8 | Thấp | Cấu hình SSH cũ trên M2 ghi IP M2 là 192.168.3.192; IP thực tế 192.168.3.193. | Sai cấu hình, cần cập nhật khi chỉnh alias. |
| F9 | Thấp | Chưa có DHCP reservation cho 192.168.3.200 (Titan LAN) và 192.168.3.193 (M2). | Có thể xung đột IP nếu router cấp lại. |
| F10 | Thấp | Nhiều container Titan đã dừng và hai bản Desktop Commander chạy song song. | Dọn dẹp, không ảnh hưởng mạng trực tiếp. |

## 9. Đích topology (đề xuất, PLANNED, chưa áp dụng)

- **Titan:** LAN (Ethernet) làm đường chính khi cáp cắm; Thunderbolt cho M2; Wi-Fi chỉ là dự phòng với metric cao hơn.
- **Thunderbolt 10.10.10.0/24:** đường nối node-to-node cố định giữa Titan và M2, phục vụ quản trị và truyền dữ liệu.
- **Dịch vụ dữ liệu và AI:** bind `127.0.0.1` hoặc dải Thunderbolt, không bind mọi giao diện (Postgres, Ollama, Redis).
- **Tường lửa:** bật trên macOS; RDP trên Titan giới hạn dải LAN/Thunderbolt hoặc tắt.
- **DHCP reservation** trên router cho 192.168.3.200, 192.168.3.193, 192.168.3.28.

## 10. Việc cần người dùng xác nhận trước khi làm

1. Cắm lại cáp LAN vào Titan (phần cứng, mình không làm được từ xa).
2. Cho phép đổi metric Wi-Fi/Ethernet trên Titan và tắt Wi-Fi nếu không cần.
3. Có muốn giới hạn RDP trên Titan, hay tắt hẳn?
4. Có muốn Postgres/Ollama/Redis trên Mac mini chỉ nghe localhost hoặc Thunderbolt? Điều này ảnh hưởng đến máy hoặc dịch vụ nào đang dùng chúng từ LAN.
5. Chủ sở hữu và phạm vi dữ liệu trên Mac mini (Postgres 5432) là gì?
6. Đặt DHCP reservation trên router.

Không thực hiện mục nào trong danh sách trên khi chưa có xác nhận.

## Nguồn bằng chứng

- Titan: `Get-NetAdapter`, `Get-NetIPAddress`, `Get-NetRoute`, `Get-DnsClientServerAddress`, `Get-NetFirewallProfile`, `Get-NetTCPConnection -State Listen`, `docker network ls`, `docker ps -a` (script `C:/Users/pc/chatcli-server/inventory.ps1`, kết quả ngày 2026-12-24)
- M2 và Mac mini: `ifconfig`, `route -n get default`, `scutil --dns`, `netstat -an -p tcp`, `socketfilterfw --getglobalstate`
- SSH: kiểm tra trực tiếp `ssh` từ M2 và Titan, ngày 2026-12-24
