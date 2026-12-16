# Mộc Chi — bản cập nhật 1.1

## Những thay đổi

1. **Biểu tượng iPhone:** bổ sung `icons/apple-touch-icon.png` ở đúng kích thước 180×180, khai báo riêng trong `index.html`, thêm metadata dành cho web app trên iOS.
2. **Vùng an toàn iPhone:** chừa phần safe area phía trên để thanh trạng thái không che logo và tiêu đề; cân lại thanh điều hướng 5 mục và khoảng trống phía dưới.
3. **Bàn phím khi thêm giao dịch:** bỏ tự động focus ô số tiền khi mở biểu mẫu; khi người dùng chạm vào trường nhập, cửa sổ tự điều chỉnh theo vùng nhìn thấy, có thể cuộn bên trong và giữ nút lưu trong tầm nhìn.
4. **Lịch thu chi:** thêm tab Lịch, chuyển tháng trước/sau, chọn ngày, xem khoản thu và chi trong từng ngày, tổng thu/chi/chênh lệch của cả tháng và danh sách giao dịch của ngày đang chọn.
5. **Cập nhật offline:** nâng service worker cache lên `moc-chi-shell-v2` để tải lại giao diện và tài nguyên mới.

## Cách cập nhật GitHub Pages

1. Giải nén ZIP này trên máy tính.
2. Mở thư mục `moc-chi-pwa` bên trong.
3. Trong repository GitHub hiện tại, thay thế các file cũ bằng file mới cùng tên và tải thêm `icons/apple-touch-icon.png`.
4. Đảm bảo `index.html`, `app.js`, `styles.css`, `manifest.webmanifest`, `sw.js` và thư mục `icons/` nằm ngay ở thư mục gốc của repository, không bị lồng thêm một thư mục `moc-chi-pwa`.
5. Nhấn **Commit changes** và đợi GitHub Pages triển khai bản mới.
6. Mở website bằng Safari và tải lại trang. Trên iPhone, xóa biểu tượng Mộc Chi cũ khỏi Màn hình chính, sau đó dùng Chia sẻ → Thêm vào Màn hình chính để nhận biểu tượng mới.

**Quan trọng:** Không xóa dữ liệu trang web/Safari để cố làm mới icon, vì thao tác đó có thể xóa dữ liệu LocalStorage đang chứa giao dịch. Bản cập nhật này giữ nguyên khóa LocalStorage `moc-chi-data-v1` và cấu trúc lưu trữ hiện tại.
