# Mộc Chi 1.4 — Sửa icon iPhone

## Thay đổi
- Thêm `apple-touch-icon.png` ngay ở thư mục gốc của GitHub Pages.
- Thêm `apple-touch-icon-2026-12.png` với URL mới để tránh Safari/iOS dùng lại biểu tượng fallback đã lưu.
- `index.html` khai báo `rel="apple-touch-icon"` trỏ trực tiếp tới icon mới ở thư mục gốc.
- Service Worker tăng cache lên `moc-chi-shell-v5` và precache hai file icon ở thư mục gốc.
- Không sửa `app.js`, không đổi khóa LocalStorage `moc-chi-data-v1`, không xóa dữ liệu giao dịch.

## Cập nhật GitHub
Tải các tệp sau lên đúng thư mục gốc của repository (cùng cấp với `index.html`), ghi đè khi được hỏi:
- `index.html`
- `sw.js`
- `apple-touch-icon.png` (tệp mới)
- `apple-touch-icon-2026-12.png` (tệp mới)

Không đặt hai ảnh icon ở trong thư mục `icons/`; chúng phải nằm ở gốc repository. Giữ nguyên các file khác.

## Kiểm tra sau Deploy
Mở trên iPhone Safari đường dẫn sau (thay USERNAME bằng tài khoản GitHub và tên repo đúng):
`https://USERNAME.github.io/REPOSITORY/apple-touch-icon-2026-12.png`

Nếu trang hiển thị hình chiếc lá trên nền xanh, GitHub Pages đã phục vụ icon đúng. Nếu thấy 404, file đang được tải sai thư mục hoặc sai repository.

## Lưu ý về icon đã cài trước đó
iOS có thể giữ icon fallback của shortcut đã tạo trước khi có icon đúng. Tệp HTML mới không nhất thiết thay đổi icon cũ ngay lập tức. Trước khi xóa shortcut Mộc Chi cũ hoặc thêm lại web app, hãy mở Mộc Chi cũ và xuất JSON, lưu file bên ngoài ứng dụng. Việc xóa web app khỏi Màn hình chính có thể xóa vùng lưu trữ riêng của web app. Chỉ sau khi đã có file JSON, mới cân nhắc gỡ shortcut cũ và thêm lại từ Safari.

## Bảo toàn dữ liệu
Không thay đổi khóa LocalStorage `moc-chi-data-v1`. Không xóa dữ liệu Safari.
