<!-- SPDX-FileCopyrightText: 2026 Junctura Contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->

# Nhật ký thay đổi

Tài liệu này ghi lại mọi thay đổi đáng chú ý của Junctura MyHealth. Bố cục tuân theo
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Số phiên bản tuân theo
[Semantic Versioning](https://semver.org/).

## Unreleased

- Nâng `@junctura/health-contracts` lên 1.2.0: thời hạn gọi năng lực 8 giây và phiên bản hợp đồng mới.
- Cập nhật tài liệu hướng dẫn bắt đầu nhanh, cấp quyền, lịch sử truy cập và các gói phụ thuộc cho khớp với bản phát hành.

## 0.6.0

- Phát hành thành phần theo số phiên bản chung của Junctura Suite.
- Đưa đầy đủ thông báo giấy phép của các gói phụ thuộc chạy trên trình duyệt và của phông chữ vào bản dựng ứng dụng. Kiểm tra các thông báo này trong ảnh container dùng để chạy ứng dụng.

## 0.3.1

- Ghi rõ các yêu cầu về cấp quyền và định danh. Bổ sung thông báo giấy phép phông chữ web và đưa giấy phép dự án vào bản chạy ứng dụng.

### Sửa lỗi

- Vẫn hiển thị chi tiết cấp quyền khi không xem được hoạt động truy cập. Quay lại trang cấp quyền sau khi đăng nhập. Cho phép đổi tài khoản nếu đăng nhập thất bại.
- Duy trì hoạt động của MyHealth trong lúc hệ thống thử đăng ký lại lược đồ bản ghi. Hiện thông báo khi không tải được các lượt đã đánh dấu.
- Hiển thị lý do truy cập khẩn cấp khi Junctura cung cấp.
- Đưa hồ sơ và mã QR bệnh nhân vào thanh điều hướng trên thiết bị di động.
- Chỉ gia hạn sau khi đã thu hồi quyền cũ. Nêu rõ những quyền vẫn còn hiệu lực.
- Cho phép mở nhật ký đầy đủ của các lượt truy cập đã đánh dấu từ trang Tổng quan. Đưa cả dấu đánh dấu vào tệp CSV xuất ra.

## [0.3.0] - 2026-12-04

### Thêm mới

- Liên kết hồ sơ đã lưu với bản ghi tương ứng trong hệ thống lõi thông qua các tùy chọn cấu hình trên bảng điều khiển Junctura và trong ứng dụng.

## [0.2.1] - 2026-12-01

### Thay đổi

- Lưu hồ sơ tự khai và dấu “không nhận ra” dưới dạng bản ghi ứng dụng trên Junctura DX-OS qua
  `@junctura/server-client` (`myhealth_profile`, `myhealth_flagged_access`). Bỏ SQLite, `MYHEALTH_DB`,
  thư mục dữ liệu và vùng lưu trữ dữ liệu của Compose.

## [0.2.0] - 2026-12-01

### Thêm mới

- **Đánh dấu lượt truy cập bạn không nhận ra** trên trang Ai đã xem. Mỗi lượt có nút đánh dấu, nhãn "Đã đánh dấu",
  gợi ý thu hồi quyền của cơ sở đó (kèm liên kết đến trang Cấp quyền) và tùy chọn bỏ đánh dấu. Trang Tổng quan nhắc
  bạn có bao nhiêu lượt đã đánh dấu. SQLite cục bộ chỉ lưu ID của mục nhật ký theo từng bệnh nhân. Dấu đánh dấu không
  được gửi cho cơ sở hay Junctura. Thêm `POST/DELETE /api/access/:id/flag`. Bệnh nhân chỉ có thể đánh dấu các mục
  trong nhật ký của chính mình.
- **Tạm dừng tất cả** trên trang Cấp quyền. Một nút thu hồi mọi quyền đang có hiệu lực sau một lần xác nhận. Hộp
  xác nhận nêu rõ số quyền và số cơ sở liên quan. Nếu chỉ thu hồi được một phần, ứng dụng báo kết quả
  (“đã thu hồi 2 quyền, còn 1 quyền”) và cho phép thử lại.
- **Gia hạn** quyền sẽ hết hạn trong vòng 14 ngày. Cấp lại quyền trong 90 ngày rồi thu hồi quyền cũ. Nếu cấp lại
  thất bại, quyền cũ vẫn giữ nguyên.
- **Gói cấp quyền nhanh** (“Đi khám”, “Mua thuốc”, “Yêu cầu thanh toán bảo hiểm”). Người dùng xem từng mục và chọn
  thời hạn. Ứng dụng bỏ qua những mục đã được cấp quyền. Ứng dụng đối chiếu theo ID ứng dụng nên vẫn nhận ra cơ sở
  có tên dài hơn tên trong tùy chọn (“Bệnh viện Đà Nẵng”).
- **Tóm tắt tháng này bằng câu dễ hiểu** trên trang Tổng quan. Tóm tắt nêu số lượt truy cập và số cơ sở trong tháng
  hiện tại theo giờ Việt Nam, cơ sở truy cập nhiều nhất, so sánh với tháng trước, các lượt bị chặn và lượt truy cập
  khẩn cấp, cùng các quyền đã cấp và đã thu hồi. Ứng dụng tổng hợp từ nhật ký truy cập theo quy tắc cố định, không dùng
  mô hình. Tóm tắt không cho biết nội dung đã được xem. `/api/overview` trả về phần tóm tắt trong trường `month`.
- **Tải nhật ký truy cập** dưới dạng tệp CSV từ trang Ai đã xem. Tệp chứa đúng các dòng đang hiển thị, dùng giờ Việt Nam
  và có dấu thứ tự byte để Excel đọc đúng. Các công thức bảng tính được vô hiệu hóa. Tệp ghi ai truy cập, khi nào,
  loại dữ liệu, mục đích và kết quả. Tệp không chứa nội dung đã được xem.

### Thay đổi

- Thiết kế lại giao diện. Trang Tổng quan hiển thị các cơ sở đã được cấp quyền, biểu đồ hoạt động trong 14 ngày có
  văn bản thay thế và các lượt truy cập mới nhất. Trang Cấp quyền nhóm các quyền theo cơ sở và gợi ý cơ sở chưa được
  cấp quyền. Trang Ai đã xem nhóm các lượt theo ngày và có thanh thống kê. Trang Khẩn cấp giải thích quy trình gồm ba
  bước. `/api/overview` trả về thêm `places`, `daily` và `recent`.
- Cập nhật để dùng Junctura DX-OS 0.3.0. Sử dụng `accessId`, các sự kiện truy cập ứng dụng đã hợp nhất và
  `exceptionalAccess` từ `/v1/me/data-access`. Hiển thị quyền đã cấp cho đơn vị nhận dữ liệu. Gửi
  `Idempotency-Key` theo yêu cầu khi cấp quyền và chuyển tiếp nguyên mã lỗi 4xx từ Junctura.

### Ghi chú

- Yêu cầu Junctura DX-OS 0.3.0.
- Phiên bản 0.1.0 chưa từng được phát hành hay gắn thẻ. Phiên bản 0.2.0 là bản công bố đầu tiên.

## 0.1.0 - 2026-11-20

### Thêm mới

- **Đăng nhập** bằng tài khoản Junctura (OpenID Connect, PKCE). Chỉ tài khoản có vai trò `patient` trong ứng dụng
  mới được đăng nhập. Hệ thống trả lỗi 403 cho tài khoản nhân viên và tài khoản có vai trò không xác định.
- Màn hình **Cấp quyền**. Cho phép một cơ sở truy cập một loại dữ liệu theo các mục đích đã nêu và trong thời hạn do
  bệnh nhân chọn (từ 30 ngày đến 1 năm). Bệnh nhân có thể xem các quyền đã cấp và lịch sử, hoặc xác nhận để thu hồi
  quyền. Tính năng dùng `/v1/me/consents` của Junctura. MyHealth chuyển tiếp token của chính bệnh nhân, nên họ chỉ
  có thể xem và thay đổi quyền của mình.
- **Ai đã xem**. Hiển thị nhật ký truy cập từ `/v1/me/data-access`, có bộ lọc theo khoảng thời gian và cơ sở.
  Các lần truy cập bị chặn được hiển thị với trạng thái tương ứng.
- **Khẩn cấp**. Hiển thị các lượt truy cập đặc biệt vào dữ liệu bệnh nhân theo cơ chế khẩn cấp và trạng thái rà soát
  của từng lượt.
- **Tổng quan**. Hiển thị số liệu và tóm tắt bằng câu dễ hiểu về các cơ sở đã được cấp quyền, lượt truy cập trong
  30 ngày gần nhất, lượt truy cập khẩn cấp đang chờ rà soát và quyền sắp hết hạn. Nội dung được tổng hợp theo quy tắc
  cố định.
- **Thông tin của tôi**. Bệnh nhân tự khai thông tin liên hệ khẩn cấp, nhóm máu và ghi chú (SQLite). Mã bệnh nhân
  hiển thị dưới dạng QR để phòng khám tìm đúng hồ sơ.
- Giao diện ưu tiên điện thoại, xây dựng trên `@junctura/health-ui`. Mặc định dùng chữ lớn, có thanh điều hướng ở
  dưới cùng và hỗ trợ giao diện sáng, tối.
- Có kiểm thử cho máy chủ và giao diện web, các lệnh `npm run check` và `npm run check:reuse`, GitHub Actions,
  Dockerfile và `compose.yaml`. Quy trình phát hành công bố tệp `junctura-myhealth-X.Y.Z.tar.gz`.
- Chính sách dự án gồm `SECURITY.md`, `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md` và `THIRD-PARTY.md`.
