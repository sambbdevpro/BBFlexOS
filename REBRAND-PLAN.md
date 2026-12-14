# BBFlex OS: rebrand và đồng bộ upstream

## Trạng thái

Nhánh `rebrand/full-bbflex` bắt đầu từ merge BBFlex `3613f002ccc06e31dc48012563e4a9283e0b7570` (upstream Javis `7a5c43fc66d6744c922bcb1340376888a0449b9e`, VERSION 0.732.2). Đây là nhánh đang chuyển đổi, chưa phải bản rebrand hoàn chỉnh.

## Danh mục hợp đồng cần chuyển đổi

| Phạm vi | Tên hiện tại | Trạng thái | Điều kiện hoàn thành |
| --- | --- | --- | --- |
| Giao diện | Javis, Javis OS | Một phần đã đổi; onboarding mặc định `Javis` → `BBFlex` trong `dashboard/setup.js` và `dashboard/index.html` | Kiểm tra tất cả ngôn ngữ, onboarding, thông báo, tài nguyên và kiểm thử UI |
| Biến môi trường | `JAVIS_STATE_DIR`, `JAVIS_PORT`, các `JAVIS_*` khác | Chưa đổi | Di chuyển launcher, installer, container và mọi caller; kiểm thử môi trường mới và dữ liệu cũ |
| Định dạng kho | `javis-pack-index` | Chưa đổi, thuộc Javis Store | Xác định hợp đồng tương thích và nguồn phân phối trước khi đổi |
| Gói bên thứ ba | `javis.anthropic-skills`, `javis.shopee-chat` | Chưa đổi, định danh của nhà phát hành | Không giả mạo tác giả; cần kho và bản gói BBFlex thực sự trước khi đổi |
| Tên hàm, module, CLI, giao thức và tài liệu | Các định danh chứa `javis` | Chưa kiểm kê đầy đủ | Lập danh sách theo từng hợp đồng; tìm tất cả caller, chuyển dữ liệu và kiểm thử tích hợp |
| Nguồn phát hành | `https://github.com/sambbdevpro/BBFlexOS.git`, `rebrand/full-bbflex` | Đã tách khỏi `main` cho bản thử | Kiểm thử nhánh phát hành và khởi động lại trước khi phát hành |
| Ghi nhận upstream | Javis OS và tác giả | Giữ | Không xóa thông tin nguồn và giấy phép |

## Scan, đối chiếu và rollback

Chạy `python tools/scan_rebrand.py` để liệt kê file đã được Git track có tên hoặc dòng chứa `javis` (không in nội dung); thêm `--json` để xử lý máy. `--base <revision>` giới hạn vào file thay đổi so với revision đó. Kết quả phân loại theo đường dẫn chỉ là gợi ý, không tự chứng minh tên nào an toàn để đổi. File nhị phân, không phải UTF-8, file bị xóa và dữ liệu chưa được Git track không được scan; ảnh và định danh không chứa chuỗi `javis` cần rà soát riêng.

| Cũ | Mới | Phạm vi và quan hệ | Trạng thái |
| --- | --- | --- | --- |
| `Javis` (assistant mặc định) | `BBFlex` | `dashboard/index.html`, `dashboard/setup.js` | Đã đổi trên nhánh này |
| `Javis` (nhãn linh vật) | `BBFlex` | `page.pet.title` trong bản dịch Anh/Việt | Đã đổi |
| `JAVIS_STATE_DIR` | Chưa chọn | `server/config.py`, launcher và môi trường runtime | Chưa đổi; cần kế hoạch di chuyển state |
| `JAVIS_PORT` | Chưa chọn | server, updater, launcher và tích hợp | Chưa đổi; cần chuyển tất cả caller và test |
| `javis-pack-index` | Không đổi khi dùng Javis Store | Hợp đồng do Store phát hành | Giữ nguyên để tương thích |
| `javis.anthropic-skills`, `javis.shopee-chat` | Không tự đổi ID nhà phát hành | Manifest, registry và dữ liệu đã cài | Giữ nguyên cho đến khi có gói BBFlex thật và di chuyển dữ liệu |
| `Javis OS` trong ghi nhận | Giữ nguyên | Tác giả, bản quyền và nguồn upstream | Giữ nguyên |

Mỗi đợt đổi được commit riêng. Rollback code bằng `git revert <commit-của-đợt>` trên nhánh thử; không dùng reset hay ghi đè dữ liệu. Trước đợt có migration, dừng riêng bản thử, sao lưu dữ liệu thử và xác minh khôi phục trên bản sao. Không triển khai migration lên `17777` trước khi chứng minh phục hồi.

## Quy trình upstream

Lần nhập `3613f002` hợp nhất toàn bộ upstream đến `7a5c43fc` (127 commit từ `f2e229bc`, 507 file thay đổi). Để rà soát các bản sau, fetch upstream, tạo nhánh tích hợp riêng từ BBFlex và so sánh `git diff --name-status 7a5c43fc..upstream/main`; phân loại theo bảo mật, core, giao diện, plugin/giao thức, installer và test. Đối chiếu danh mục trên trước khi chọn merge toàn bộ hay cherry-pick các commit kèm phụ thuộc; kiểm thử trước khi đưa vào nhánh phát hành. Không tự nhận thay đổi upstream là đã tương thích với rebrand.

## Cách ly bản thử

Checkout này, `.venv` và `D:\BBFlexOS-Rebrand-Data` độc lập với `D:\BBFlexOS-Runtime` và `D:\BBFlexOS-Data`. Cổng thử 17780 chỉ bind localhost; không sao chép dữ liệu thật. Môi trường thử chạy cùng tài khoản Windows nên không phải sandbox bảo mật, và có thể thừa hưởng credential hoặc CLI của máy. Không kết nối tài khoản thật hoặc bật các tác vụ tự động khi chưa kiểm tra.
