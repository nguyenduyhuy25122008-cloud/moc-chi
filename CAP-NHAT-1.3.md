# Mộc Chi – cập nhật 1.3: Hạn chế phóng to do chạm hai lần trên iPhone

## Đã sửa
- Thêm `touch-action: manipulation` cho trang để ngăn thao tác chạm hai lần vô tình kích hoạt zoom.
- Vẫn cho phép cuộn trang và phóng to bằng thao tác chụm/mở hai ngón tay, không khóa hoàn toàn khả năng phóng to hỗ trợ tiếp cận.
- Đặt cỡ chữ các ô nhập trên màn hình nhỏ tối thiểu 16px để hạn chế Safari tự phóng to khi focus vào ô nhập.
- Tăng phiên bản cache Service Worker lên `moc-chi-shell-v4` để iPhone lấy CSS và mã nguồn mới.
- Không thay đổi cấu trúc dữ liệu hoặc khóa LocalStorage `moc-chi-data-v1`.

## Cập nhật GitHub Pages
1. Giải nén ZIP.
2. Mở thư mục `moc-chi-pwa` bên trong.
3. Trong repository cũ, thay thế `styles.css` và `sw.js` ở thư mục gốc bằng hai file mới.
4. Commit changes và đợi GitHub Pages triển khai.
5. Đóng hẳn Mộc Chi, mở website trong Safari khi có mạng rồi tải lại trang. Sau đó mở lại biểu tượng Mộc Chi.

## Dữ liệu
Bản cập nhật không xóa LocalStorage, không thay đổi `moc-chi-data-v1`. Không cần gỡ ứng dụng hoặc xóa dữ liệu Safari.
