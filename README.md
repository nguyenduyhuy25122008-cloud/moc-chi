# Mộc Chi PWA — Phiên bản thiết kế lại 2.0

Ứng dụng quản lý thu chi cá nhân hoạt động **offline**, lưu trữ cục bộ bằng `LocalStorage` (giữ nguyên khóa **`moc-chi-data-v1`** để bảo toàn toàn bộ giao dịch & danh mục cũ).

## Điểm mới trong bản 2.0
- **Phong cách Warm Botanical Ledger**: nền giấy kem ấm (`#F6F3EC`), xanh bách đậm (`#1D352B`), đất nung dịu (`#C45335`) cho chi tiêu, ngọc bích (`#1C7C5C`) cho thu nhập; chế độ tối (Dark Mode) tông rêu đêm & đồng thau ấm.
- **Logo & bộ biểu tượng hoàn toàn mới**: đầy đủ `apple-touch-icon.png`, `apple-touch-icon-2026-12.png` (cho iPhone/iOS) và thư mục `icons/` (`icon-192.png`, `icon-512.png`, `apple-touch-icon.png`) khắc phục triệt để lỗi thiếu file icon khi cache Service Worker.
- **Giữ nguyên 100% chức năng**:
  - **Nhập vào**: chọn Thu/Chi, bàn phím máy tính bỏ túi (có xem trước biểu thức & tự tính khi bấm Lưu), lưới danh mục có màu sắc, thêm/sửa/xóa danh mục.
  - **Lịch**: xem thu/chi gọn theo ngày, tổng kết tháng, chạm 2 lần vào ngày để sửa nhanh giao dịch.
  - **Thống kê**: biểu đồ tròn (donut) tỷ trọng chi tiêu, tổng kết tháng và top 5 khoản chi nổi bật.
  - **Tổng quan**: thẻ số dư có nút ẩn/hiện riêng tư, thống kê thu/chi tháng và 7 giao dịch gần nhất.
  - **Dữ liệu**: xuất/nhập bản sao lưu **JSON** và **CSV**.
- **Service Worker**: nâng cache lên `moc-chi-shell-v8`.

## Cách cập nhật lên GitHub
1. Giải nén file zip này và **tải đè toàn bộ file + thư mục `icons/`** lên thư mục gốc của repository `moc-chi` (cùng cấp với `index.html`).
2. Nhấn **Commit changes** và chờ GitHub Pages triển khai.
3. Mở Safari trên iPhone, tải lại trang để nhận bản mới (không xóa dữ liệu trang web để giữ nguyên giao dịch).
4. **Lưu ý về icon cũ trên iPhone**: trước khi xóa shortcut cũ để thêm lại logo mới, hãy mở tab **Dữ liệu → Xuất dữ liệu JSON** để sao lưu an toàn.
