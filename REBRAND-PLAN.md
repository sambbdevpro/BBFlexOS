# BBFlex OS: rebrand và đồng bộ upstream

## Trạng thái

Nhánh `rebrand/full-bbflex` bắt đầu từ merge BBFlex `3613f002ccc06e31dc48012563e4a9283e0b7570` (upstream Javis `7a5c43fc66d6744c922bcb1340376888a0449b9e`, VERSION 0.732.2). Đây là nhánh đang chuyển đổi, chưa phải bản rebrand hoàn chỉnh.

## Chiến lược rebrand (đã chốt)

- **Chỉ đổi bề nổi (Surface Rebrand):** Đổi toàn bộ thương hiệu, nhãn hiển thị, văn bản giao diện (`dashboard/i18n/*.json`, `dashboard/index.html`, thông báo trả về người dùng, nhãn đồ thị) sang **BBFlex / BBFlex OS**.
- **Giữ nguyên định danh bên trong hệ thống:** Giữ nguyên tên hàm/module/class, biến môi trường `JAVIS_*`, `localStorage` keys (`javis.*`), giao thức/MCP (`mcp_servers.javis`), ID gói nhà phát hành (`javis.*`), và tên thư mục vật lý trên đĩa (`Javis/`, `.javis/`) để không làm vỡ dữ liệu người dùng và giữ khả năng đồng bộ bản vá từ upstream.
- **Cây VAULT & File Manager (Cách 2):** Giữ nguyên `.javis/` và `Javis/` trên đĩa; mặc định **ẩn thư mục hệ thống** (thư mục ẩn bắt đầu bằng `.` và `Javis/` ở gốc brain) khỏi cây VAULT và trang Tệp tin, kèm công tắc **"Hiện thư mục hệ thống"** cho quản trị viên khi cần mở.

## Danh mục phạm vi rebrand

| Phạm vi | Tên hiện tại | Quyết định | Trạng thái / Ghi chú |
| --- | --- | --- | --- |
| Giao diện & thông báo người dùng | `Javis`, `Javis OS` | **Đổi sang BBFlex / BBFlex OS** | Đang thực hiện theo đợt; onboarding (`setup.js`), nhãn linh vật (`page.pet.title`) và Đợt 1 vỏ chính/chat/thoại/thông báo/cài đặt/đăng nhập (`vi.json`, `en.json`, `index.html`) đã đổi; các khóa `Javis Core` và trang tính năng (`cs.*`, `models.*`, `nv.*`, `ht.*`, `ib.*`, `lv.*`, `ol.*`, `gh.*`, `star.*`, …) chờ các đợt tiếp theo |
| Cây VAULT & File Manager | `.javis/`, `Javis/`, dot-folders | **Giữ nguyên trên đĩa; ẩn mặc định trên UI (Cách 2)** | Kèm nút bật/tắt *"Hiện thư mục hệ thống"* (`localStorage` `javis_vault_show_sys`); không đổi tên vật lý |
| Nhãn cụm đồ thị (HUD) | `JAVIS` (nếu có note trong `Javis/`) | **Hiển thị bề nổi là `BBFlex`** | Giữ nguyên đường dẫn node và `graph_builder.py` bên trong |
| Biến môi trường | `JAVIS_STATE_DIR`, `JAVIS_PORT`, các `JAVIS_*` khác | **Giữ nguyên (nội bộ)** | Không đổi để giữ tương thích runtime, launcher, container và upstream |
| Định dạng kho & gói bên thứ ba | `javis-pack-index`, `javis.anthropic-skills`, `javis.shopee-chat` | **Giữ nguyên (hợp đồng ngoài)** | Giữ tương thích với Javis Store và không giả mạo ID nhà phát hành |
| Tên hàm, module, CLI, giao thức, đường dẫn lõi | Các định danh nội bộ chứa `javis` | **Giữ nguyên (nội bộ)** | Giảm rủi ro hỏng dữ liệu và giảm conflict khi đồng bộ upstream |
| Nguồn phát hành | `https://github.com/sambbdevpro/BBFlexOS.git`, `rebrand/full-bbflex` | **Tách nhánh riêng cho BBFlex** | Đã tách khỏi `main` cho bản thử `17780` |
| Ghi nhận upstream | Javis OS và tác giả | **Giữ nguyên** | Không xóa thông tin nguồn và giấy phép |

## Scan, đối chiếu và rollback

Chạy `python tools/scan_rebrand.py` để liệt kê file đã được Git track có tên hoặc dòng chứa `javis` (không in nội dung); thêm `--json` để xử lý máy. `--base <revision>` giới hạn vào file thay đổi so với revision đó. Với chiến lược chỉ đổi bề nổi, ưu tiên theo dõi nhóm `interface` (`dashboard/`) và các thông báo hướng người dùng; các nhóm `core-contract`, `plugin-contract` chỉ kiểm tra chuỗi hiển thị ra ngoài.

| Cũ | Mới | Phạm vi và quan hệ | Trạng thái |
| --- | --- | --- | --- |
| `Javis` (assistant mặc định) | `BBFlex` | `dashboard/index.html`, `dashboard/setup.js` | Đã đổi trên nhánh này |
| `Javis` (nhãn linh vật) | `BBFlex` | `page.pet.title` trong bản dịch Anh/Việt | Đã đổi |
| `.javis/`, `Javis/` trên cây VAULT & Files | Ẩn mặc định + nút *"Hiện thư mục hệ thống"* | `dashboard/vault-pins.js`, `dashboard/index.html`, `dashboard/console.js`, `dashboard/style.css`, `dashboard/i18n/*.json` | Đã triển khai trên nhánh này (Cách 2, không đổi thư mục đĩa) |
| Cụm `JAVIS` trên nhãn đồ thị HUD | `BBFlex` (chỉ nhãn hiển thị) | `dashboard/app.js` (`renderConceptLabels`) | Đã triển khai trên nhánh này |
| Đợt 1 bề nổi (vỏ chính, chat, thoại, thông báo, cài đặt, đăng nhập) | `BBFlex` / `BBFlex OS` | 97 khóa `dashboard/i18n/{vi,en}.json` + fallback `dashboard/index.html` (giữ nguyên biến `JAVIS_*`, `JAVIS ACTIVATION CODE`, `javisos.com`, `Javis Store`, `Javis Core` và các trang `cs.*`, `models.*`, `nv.*`, `ht.*`, `ib.*`, `lv.*`, `ol.*`, `gh.*`, `star.*`) | Đã triển khai trên nhánh này |
| `JAVIS_STATE_DIR`, `JAVIS_PORT`, hàm/module nội bộ | Giữ nguyên | `server/`, `cli/`, launcher, `localStorage` | Chốt giữ nguyên theo chiến lược bề nổi |
| `javis-pack-index`, `javis.*` | Giữ nguyên | Store, manifest, registry | Chốt giữ nguyên để tương thích |
| `Javis OS` trong ghi nhận | Giữ nguyên | Tác giả, bản quyền và nguồn upstream | Giữ nguyên |

Mỗi đợt đổi được commit riêng. Rollback code bằng `git revert <commit-của-đợt>` trên nhánh thử; không dùng reset hay ghi đè dữ liệu. Trước đợt có migration, dừng riêng bản thử, sao lưu dữ liệu thử và xác minh khôi phục trên bản sao. Không triển khai migration lên `17777` trước khi chứng minh phục hồi.

## Quy trình upstream

Lần nhập `3613f002` hợp nhất toàn bộ upstream đến `7a5c43fc` (127 commit từ `f2e229bc`, 507 file thay đổi). Để rà soát các bản sau, fetch upstream, tạo nhánh tích hợp riêng từ BBFlex và so sánh `git diff --name-status 7a5c43fc..upstream/main`; phân loại theo bảo mật, core, giao diện, plugin/giao thức, installer và test. Đối chiếu danh mục trên trước khi chọn merge toàn bộ hay cherry-pick các commit kèm phụ thuộc; kiểm thử trước khi đưa vào nhánh phát hành. Không tự nhận thay đổi upstream là đã tương thích với rebrand.

## Cách ly bản thử

Checkout này, `.venv` và `D:\BBFlexOS-Rebrand-Data` độc lập với `D:\BBFlexOS-Runtime` và `D:\BBFlexOS-Data`. Cổng thử 17780 chỉ bind localhost; không sao chép dữ liệu thật. Môi trường thử chạy cùng tài khoản Windows nên không phải sandbox bảo mật, và có thể thừa hưởng credential hoặc CLI của máy. Không kết nối tài khoản thật hoặc bật các tác vụ tự động khi chưa kiểm tra.
