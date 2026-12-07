<!-- SPDX-FileCopyrightText: 2026 Junctura Contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->
# Sử dụng MyHealth

## Đồng thuận

Mục **Đang cho phép** gom các đồng thuận theo nơi nhận. Mục này cho biết mỗi quyền còn bao nhiêu ngày và làm nổi bật quyền hết hạn trong vòng 14 ngày. Chọn **Có thể bạn muốn cho phép** để mở biểu mẫu đã điền sẵn lựa chọn. Các quyền đã hết hạn hoặc đã thu hồi nằm trong **Lịch sử đồng thuận**.

Trong biểu mẫu, bạn có thể chọn thời hạn từ 30 ngày đến 1 năm. Máy chủ chấp nhận số ngày từ 1 đến 365, tính theo số nguyên. Trước khi gửi yêu cầu tới Core, máy chủ kiểm tra loại dữ liệu, nơi nhận và mục đích. MyHealth lấy các lựa chọn từ [hợp đồng năng lực của Junctura Health](https://github.com/vku2-open-source-2026/junctura-health/tree/main/contracts).

| Loại dữ liệu | Nơi xem | Mục đích |
| --- | --- | --- |
| Hồ sơ chuyển tuyến | Bệnh viện | Tiếp nhận chuyển tuyến |
| Tóm tắt trước khi khám | Bệnh viện | Điều trị |
| Danh sách dị ứng | Bệnh viện, Nhà thuốc | Điều trị, phát thuốc |
| Lịch sử tiêm chủng | Bệnh viện | Điều trị |
| Kiểm tra đơn thuốc | Nhà thuốc | Phát thuốc |
| Đối chiếu chi phí điều trị | Bảo hiểm y tế | Giám định chi phí bảo hiểm |

- Khi bạn chọn **Thu hồi**, MyHealth yêu cầu xác nhận và báo nếu nơi nhận vẫn có quyền theo một đồng thuận khác. Khi quyền tương ứng hết hiệu lực, hệ thống có thể chặn những lượt truy cập cần đồng thuận.
- Khi bạn chọn **Tạm khóa tất cả**, hộp xác nhận cho biết có bao nhiêu quyền và bao nhiêu nơi. Nếu chỉ thu hồi được một phần, MyHealth báo số quyền đã thu hồi và số quyền cần thử lại.
- Nút **Gia hạn** xuất hiện khi đồng thuận còn hiệu lực tối đa 14 ngày và biểu mẫu vẫn có lựa chọn tương ứng. MyHealth thu hồi quyền cũ rồi cấp lại quyền trong 90 ngày. Nếu cấp lại thất bại, giao diện báo để bạn có thể cho phép lại.
- Mục **Gói cho phép nhanh** có ba gói “Đi khám ở bệnh viện”, “Mua thuốc ở nhà thuốc” và “Thanh toán bảo hiểm y tế”. Bạn có thể xem lại từng mục và chọn thời hạn. MyHealth bỏ qua những mục bạn đã cấp quyền.

## Nhật ký truy cập và cấp cứu

Trang **Ai đã xem** nhóm các lượt truy cập theo ngày giờ Việt Nam. Mỗi dòng cho biết nơi xem, thời điểm, loại dữ liệu và mục đích. Kết quả có thể là đã xem, đang xử lý hoặc bị chặn. Bạn có thể lọc theo thời gian (7 ngày, 30 ngày hoặc tất cả) và theo nơi xem. Số liệu ở đầu trang được tính từ các dòng đang hiển thị.

- Khi Core báo đã rút gọn nhật ký, MyHealth cho biết nhật ký chỉ có 200 lượt gần nhất.
- Chọn **Tôi không nhận ra lần này** để đánh dấu một lượt đã xem. Bạn có thể bỏ đánh dấu hoặc mở trang Đồng thuận từ gợi ý thu hồi. MyHealth lưu dấu theo từng người bệnh. Việc đánh dấu không gửi báo cáo tới nơi đã xem và không sửa nhật ký Core.
- Chọn **Tải nhật ký (CSV)** để xuất các dòng đang hiển thị, kèm giờ Việt Nam và trạng thái đánh dấu. Bạn có thể mở tệp bằng Excel. Tệp không chứa nội dung dữ liệu sức khỏe mà các nơi đã xem.
- Trang **Cấp cứu** giải thích cách yêu cầu truy cập, ghi nhận và rà soát khi cơ sở cần xem dữ liệu trong tình huống khẩn cấp mà chưa có đồng thuận. Nếu Core trả về lý do, bạn sẽ thấy lý do trên trang. Trang cũng hiển thị kết quả rà soát như đang chờ, hợp lý hoặc không hợp lý.

## Tổng quan và thông tin tự khai

Trang **Tổng quan** dùng quy tắc cố định để tổng hợp số liệu theo tháng lịch Việt Nam. Bạn có thể xem tổng số lượt truy cập, nơi xem nhiều nhất và số liệu so với tháng trước. Phần tổng hợp cũng có lượt bị chặn, lượt cấp cứu và số đồng thuận đã cấp hoặc đã thu hồi.

Trang cho biết có bao nhiêu nơi đang có quyền xem và quyền nào sắp hết hạn ở từng nơi. Bạn còn có thể xem biểu đồ 14 ngày kèm mô tả bằng chữ và năm lượt gần nhất. MyHealth hiện cảnh báo khi có lượt cấp cứu đang chờ rà soát. Bạn có thể mở các lượt đã đánh dấu từ thông báo trên trang.

Trong mục **Của tôi**, bạn có thể sửa thông tin người liên hệ khẩn cấp, nhóm máu và ghi chú. Mở mã QR người bệnh để nơi khám tra cứu mã. Nếu đã cấu hình nguồn gốc, hồ sơ đã lưu có liên kết tới bản ghi tương ứng trong console Junctura.

## Ảnh giao diện

Các ảnh bên dưới chụp từ bản demo dùng dữ liệu giả lập.

| Màn hình | Desktop | Điện thoại |
| --- | --- | --- |
| Trang chào | [Trang chào](screenshots/00-landing.png) | |
| Tổng quan | [Tổng quan](screenshots/06-overview-desktop.png) | [Tổng quan](screenshots/01-overview-phone.png) |
| Đồng thuận | [Danh sách đồng thuận](screenshots/07-consents-desktop.png) · [Hộp thoại cấp quyền](screenshots/09-grant-dialog-desktop.png) | [Đồng thuận và thu hồi](screenshots/02-consents-phone.png) |
| Ai đã xem | [Nhật ký đã lọc](screenshots/08-access-desktop.png) | [Nhật ký](screenshots/03-access-phone.png) |
| Cấp cứu | | [Lượt cấp cứu](screenshots/04-emergency-phone.png) |
| Của tôi | | [Thông tin tự khai và mã QR](screenshots/05-profile-phone.png) |
