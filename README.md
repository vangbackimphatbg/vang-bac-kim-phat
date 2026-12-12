# Vàng Bạc Kim Phát

Mã nguồn Floot của ứng dụng quản lý tiệm vàng, cập nhật ngày 12/12/2026. Ứng dụng quản trị chạy trên Floot với PostgreSQL và tài khoản được cấp quyền `admin`. Gói này chứa mã và cấu trúc bảng. Mỗi tệp đồng bộ từ Floot trong lần cập nhật được đối chiếu SHA-256 với Floot.

## Sử dụng bản Floot

1. Mở dự án **Vàng Bạc Kim Phát** đang có trong Floot. Các sửa đổi của đợt này đã có tại điểm khôi phục **Sửa tổng doanh thu theo ngày và thao tác quét QR**.
2. Dùng tài khoản quản trị đã được cấp quyền. Để cấu hình một dự án mới, dùng database và các giá trị môi trường của dự án mới theo `.env.example`. Giữ thông tin đăng nhập trong hệ thống quản lý bí mật. Áp dụng `database/schema.sql` trên database trống khi cần tái tạo cấu trúc.
3. Trên bản xem trước, thử với dữ liệu giả theo quy trình nhập hàng → bán hàng → xem phiếu → tải PDF. Kiểm tra camera và máy in trên thiết bị thực tế, kiểm tra đặt lại mật khẩu qua email, rồi kiểm tra lưu trên thiết bị thứ nhất và đọc lại trên thiết bị thứ hai trước khi đưa vào vận hành.

## Sao lưu và khôi phục

Trong **Cài đặt → Sao lưu và khôi phục**, tải tệp JSON sau mỗi đợt cập nhật dữ liệu quan trọng và lưu tệp ở nơi riêng tư. Hệ thống giữ tối đa 30 bản theo ngày có thay đổi và 10 bản trước khi khôi phục. Khi chọn một tệp hoặc bản trên máy chủ, ứng dụng yêu cầu xác nhận và sao lưu dữ liệu hiện tại trước khi thay thế. Thử quy trình khôi phục trong một môi trường thử với dữ liệu giả.

Dữ liệu của tiệm được lưu theo tài khoản quản trị. Hãy dùng cùng tài khoản khi kiểm tra đồng bộ giữa các thiết bị. Phiếu PDF là chứng từ nội bộ của ứng dụng.

## GitHub Pages

Gói **Kim-Phat-GitHub-Pages.zip** là trang giới thiệu tĩnh có sổ kho minh họa. GitHub Pages phục vụ gói đó. Đăng nhập, dữ liệu thật và khôi phục chạy trên ứng dụng quản trị Floot.
