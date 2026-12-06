<!-- SPDX-FileCopyrightText: 2026 Junctura Contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->
# Sử dụng MyHealth

## Đồng thuận

**Đang cho phép** nhóm đồng thuận theo nơi nhận, hiển thị số ngày còn lại và làm nổi bật hạn trong vòng 14 ngày. **Có thể bạn muốn cho phép** mở biểu mẫu với lựa chọn điền sẵn. **Lịch sử đồng thuận** hiển thị các quyền đã hết hạn hoặc đã thu hồi.

Biểu mẫu cho phép chọn thời hạn từ 30 ngày đến 1 năm. Máy chủ chấp nhận số ngày nguyên từ 1 đến 365 và kiểm tra loại dữ liệu, nơi nhận và mục đích trước khi gửi tới Core. Các lựa chọn lấy từ [hợp đồng năng lực của Junctura Health](https://github.com/vku2-open-source-2026/junctura-health/tree/main/contracts).

| Loại dữ liệu | Nơi xem | Mục đích |
| --- | --- | --- |
| Hồ sơ chuyển tuyến | Bệnh viện | Tiếp nhận chuyển tuyến |
| Tóm tắt trước khi khám | Bệnh viện | Điều trị |
| Danh sách dị ứng | Bệnh viện, Nhà thuốc | Điều trị, phát thuốc |
| Lịch sử tiêm chủng | Bệnh viện | Điều trị |
| Kiểm tra đơn thuốc | Nhà thuốc | Phát thuốc |
| Đối chiếu chi phí điều trị | Bảo hiểm y tế | Giám định chi phí bảo hiểm |

- **Thu hồi** yêu cầu xác nhận và cho biết nếu nơi nhận còn quyền theo một đồng thuận khác. Lượt truy cập cần đồng thuận có thể bị chặn sau khi quyền tương ứng hết hiệu lực.
- **Tạm khóa tất cả** hiển thị số quyền và số nơi trong một hộp xác nhận. Nếu chỉ thu hồi được một phần, MyHealth cho biết số quyền đã thu hồi và số quyền cần thử lại.
- **Gia hạn** xuất hiện khi đồng thuận còn hiệu lực, còn tối đa 14 ngày và vẫn có lựa chọn tương ứng. MyHealth thu hồi quyền cũ trước rồi cấp lại quyền trong 90 ngày. Nếu bước cấp lại thất bại, giao diện báo để người bệnh có thể cho phép lại.
- **Gói cho phép nhanh** có các gói “Đi khám ở bệnh viện”, “Mua thuốc ở nhà thuốc” và “Thanh toán bảo hiểm y tế”. Người bệnh xem lại từng mục và chọn thời hạn. Các mục tương ứng với quyền đang có được bỏ qua.

## Nhật ký truy cập và cấp cứu

**Ai đã xem** nhóm lượt theo ngày giờ Việt Nam. Nhật ký cho biết nơi xem, thời điểm, loại dữ liệu, mục đích và kết quả đã xem, đang xử lý hoặc bị chặn. Các bộ lọc gồm 7 ngày, 30 ngày, tất cả và nơi xem. Số liệu trên đầu trang lấy từ các dòng đang hiển thị.

- Khi Core báo nhật ký đã bị rút gọn, MyHealth hiển thị thông báo chỉ có 200 lượt gần nhất.
- **Tôi không nhận ra lần này** đánh dấu một lượt đã xem. Người bệnh có thể bỏ đánh dấu hoặc mở trang Đồng thuận từ gợi ý thu hồi. Dấu được lưu theo người bệnh, không gửi báo cáo tới nơi đã xem và không sửa nhật ký Core.
- **Tải nhật ký (CSV)** xuất các dòng đang hiện với giờ Việt Nam và trạng thái đánh dấu. Tệp hỗ trợ mở bằng Excel và không kèm nội dung dữ liệu sức khỏe đã được đọc.
- **Cấp cứu** giải thích các bước yêu cầu, ghi nhận và rà soát khi cơ sở cần xem dữ liệu trong tình huống khẩn cấp mà chưa có đồng thuận. Trang hiển thị lý do nếu Core có trả về và kết quả rà soát như đang chờ, hợp lý hoặc không hợp lý.

## Tổng quan và thông tin tự khai

**Tổng quan** tóm tắt theo tháng lịch Việt Nam bằng quy tắc cố định. Nội dung gồm tổng lượt, nơi xem nhiều nhất, so sánh tháng trước, lượt bị chặn, lượt cấp cứu, số đồng thuận được cấp và thu hồi. Trang cũng hiển thị số nơi đang được xem, quyền sắp hết hạn theo từng nơi, biểu đồ 14 ngày có mô tả bằng chữ, năm lượt gần nhất và cảnh báo lượt cấp cứu đang chờ rà soát. Người bệnh có thể mở các lượt đã đánh dấu từ thông báo trên trang này.

**Của tôi** cho phép sửa thông tin người liên hệ khẩn cấp, nhóm máu và ghi chú, đồng thời mở mã QR người bệnh để nơi khám tra cứu mã. Khi có cấu hình nguồn gốc, hồ sơ đã lưu có liên kết mở bản ghi tương ứng trong console Junctura.

## Ảnh giao diện

Ảnh từ bản demo với dữ liệu giả lập.

| Màn hình | Desktop | Điện thoại |
| --- | --- | --- |
| Trang chào | [Trang chào](screenshots/00-landing.png) | |
| Tổng quan | [Tổng quan](screenshots/06-overview-desktop.png) | [Tổng quan](screenshots/01-overview-phone.png) |
| Đồng thuận | [Danh sách đồng thuận](screenshots/07-consents-desktop.png) · [Hộp thoại cấp quyền](screenshots/09-grant-dialog-desktop.png) | [Đồng thuận và thu hồi](screenshots/02-consents-phone.png) |
| Ai đã xem | [Nhật ký đã lọc](screenshots/08-access-desktop.png) | [Nhật ký](screenshots/03-access-phone.png) |
| Cấp cứu | | [Lượt cấp cứu](screenshots/04-emergency-phone.png) |
| Của tôi | | [Thông tin tự khai và mã QR](screenshots/05-profile-phone.png) |
