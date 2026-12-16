# Mộc Chi – cập nhật 1.2: Sửa bàn phím nhập số trên iPhone

## Đã sửa
- Khi mở dấu `+`, bàn phím không tự bật.
- Khi chạm ô **SỐ TIỀN**, trường nhập dùng `type="tel"` + `inputmode="numeric"` để gọi bàn phím số trên iPhone.
- Không thay đổi bố cục modal ngay trong sự kiện `focusin`; chờ `visualViewport` xác nhận bàn phím đã mở rồi mới điều chỉnh chiều cao/cuộn đến ô nhập.
- Nâng phiên bản cache Service Worker lên `moc-chi-shell-v3` để tải file mới.
- Giữ nguyên khóa LocalStorage `moc-chi-data-v1`; không xóa hoặc chuyển đổi dữ liệu đang có.

## Cập nhật GitHub Pages
1. Giải nén ZIP.
2. Mở thư mục `moc-chi-pwa` bên trong.
3. Tải đè các file ở đúng vị trí trong repository cũ: `app.js`, `sw.js`, `README.md` và `CAP-NHAT-1.2.md`. Có thể tải lại toàn bộ các file để đồng bộ cùng phiên bản.
4. Commit changes và chờ GitHub Pages triển khai xong.
5. Trên iPhone, đóng hẳn ứng dụng Mộc Chi rồi mở lại khi có mạng để Service Worker nhận phiên bản mới. Nếu chưa cập nhật, mở URL website trong Safari và tải lại trang; không xóa dữ liệu website hoặc lịch sử Safari.

## Lưu ý
Bản sửa không tự bật bàn phím khi mở cửa sổ. Bàn phím số chỉ xuất hiện sau khi người dùng chạm vào ô số tiền. Cần kiểm thử thực tế trên iPhone vì bàn phím iOS được hệ điều hành điều khiển.
