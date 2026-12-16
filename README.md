# Mộc Chi — ứng dụng quản lý chi tiêu cá nhân

## Tính năng
- Tổng quan số dư, tổng thu/chi tháng và giao dịch gần đây.
- Thêm, sửa, xóa giao dịch thu/chi; chọn danh mục, ngày và ghi chú.
- Tự tạo, sửa, xóa danh mục; tùy chỉnh emoji và màu sắc.
- Lịch thu chi theo tháng, xem tổng thu/chi từng ngày và danh sách giao dịch của ngày được chọn.
- Thống kê chi tiêu theo danh mục bằng biểu đồ tròn, lọc theo tháng.
- Lưu cục bộ bằng LocalStorage; không cần tài khoản, không gửi dữ liệu lên máy chủ.
- Xuất bản sao lưu JSON, xuất giao dịch CSV; nhập JSON hoặc CSV.
- Dark Mode, thiết kế responsive và PWA hỗ trợ cài đặt/offline.

## Chạy trên máy tính
PWA và Service Worker yêu cầu `localhost` hoặc HTTPS (không chạy đầy đủ khi mở trực tiếp `index.html` bằng `file://`).

Cách nhanh nếu đã cài Python:

```bash
python -m http.server 8000
```

Sau đó mở `http://localhost:8000` trong Chrome/Edge.

## Cài trên điện thoại
1. Đưa toàn bộ thư mục này lên một hosting tĩnh có HTTPS (ví dụ GitHub Pages hoặc hosting cá nhân).
2. Mở địa chỉ trang web trên điện thoại.
3. Android/Chrome: chọn nút cài đặt nếu trình duyệt hiển thị, hoặc menu ⋮ → Install app / Add to Home screen.
4. iPhone/iPad: mở trang bằng Safari → Chia sẻ → Thêm vào Màn hình chính. Nếu đã cài bản cũ, hãy xóa biểu tượng cũ khỏi Màn hình chính rồi thêm lại để iOS tải icon mới.

## Sao lưu và riêng tư
Dữ liệu chỉ nằm trong LocalStorage trên trình duyệt đang sử dụng. Hãy xuất JSON định kỳ. Khi nhập JSON, dữ liệu hiện tại sẽ được thay thế; CSV sẽ thêm các giao dịch hợp lệ vào dữ liệu đang có. Nên xuất bản sao trước khi khôi phục JSON.
